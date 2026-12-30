import * as THREE from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

import { SHUTTER_SAMPLES } from '../edit-timeline.constants'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/**
 * An open shutter, like in a film camera: one picture is the average of several moments just
 * before it. What moves fast smears, what stands still stays sharp. Every sample is also moved by
 * part of a pixel, which smooths the edges at no extra cost.
 */
export function createShutter(renderer: THREE.WebGLRenderer) {
  const options = { type: THREE.HalfFloatType, generateMipmaps: false }
  const sample = new THREE.WebGLRenderTarget(1, 1, options)
  const sum = new THREE.WebGLRenderTarget(1, 1, { ...options, depthBuffer: false })
  const adder = new THREE.ShaderMaterial({
    uniforms: { map: { value: sample.texture }, share: { value: 1 / SHUTTER_SAMPLES } },
    vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform float share;
      varying vec2 vUv;
      void main() { gl_FragColor = vec4(texture(map, vUv).rgb * share, 1.0); }
    `,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    depthTest: false,
    depthWrite: false,
  })
  const printer = new THREE.ShaderMaterial({
    uniforms: { map: { value: sum.texture }, vignette: { value: 0 } },
    vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform float vignette;
      varying vec2 vUv;
      void main() {
        vec2 away = vUv - 0.5;
        float edge = 1.0 - vignette * smoothstep(0.12, 0.62, dot(away, away) * 1.6);
        gl_FragColor = vec4(texture(map, vUv).rgb * edge, 1.0);
        #include <colorspace_fragment>
        // a trace of grain, so that dark gradients do not show steps
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor.rgb += (grain - 0.5) / 160.0;
      }
    `,
    depthTest: false,
    depthWrite: false,
  })
  const addQuad = new FullScreenQuad(adder)
  const printQuad = new FullScreenQuad(printer)
  const size = new THREE.Vector2()

  return {
    resize() {
      renderer.getDrawingBufferSize(size)
      sample.setSize(size.x, size.y)
      sum.setSize(size.x, size.y)
    },
    /** `pose` moves the scene to a moment; it runs once per sample and last for `time` itself. */
    expose(
      time: number,
      /** How long the shutter is open, in seconds. */
      length: number,
      vignette: number,
      scene: THREE.Scene,
      camera: THREE.PerspectiveCamera,
      pose: (time: number) => void,
    ) {
      renderer.setRenderTarget(sum)
      renderer.setClearColor('#000000', 1)
      renderer.clear()
      renderer.autoClear = true
      for (let index = 1; index <= SHUTTER_SAMPLES; index += 1) {
        pose(Math.max(0, time - length * (1 - index / SHUTTER_SAMPLES)))
        // R2 sequence: spreads any number of samples evenly over the pixel
        const x = ((index * 0.7548777) % 1) - 0.5
        const y = ((index * 0.5698403) % 1) - 0.5
        camera.setViewOffset(size.x, size.y, x, y, size.x, size.y)
        // one shadow map serves the whole picture
        renderer.shadowMap.needsUpdate = index === 1
        renderer.setRenderTarget(sample)
        renderer.render(scene, camera)
        renderer.setRenderTarget(sum)
        renderer.autoClear = false
        addQuad.render(renderer)
        renderer.autoClear = true
      }
      renderer.setRenderTarget(null)
      printer.uniforms.vignette.value = vignette
      printQuad.render(renderer)
    },
    dispose() {
      sample.dispose()
      sum.dispose()
      adder.dispose()
      printer.dispose()
      addQuad.dispose()
      printQuad.dispose()
    },
  }
}
