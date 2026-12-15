import {
  HalfFloatType,
  LinearFilter,
  NoBlending,
  RedFormat,
  type Camera,
  type Scene,
  ShaderMaterial,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

import { blurFragment, developFragment, fullScreenVertex } from './shaders'

/** Each step blurs the one before. Bigger jumps would skip pixels and leave stripes. */
const FINE_SCALE = 1 / 2
const NEAR_SCALE = 1 / 4
const FAR_SCALE = 1 / 10

const createTarget = (samples: number) =>
  new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    format: RedFormat,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: samples > 0,
    samples,
  })

const createPass = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']) =>
  new FullScreenQuad(
    new ShaderMaterial({
      vertexShader: fullScreenVertex,
      fragmentShader,
      uniforms,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
    }),
  )

/** Collects the light of one view, blurs a copy into a halo, and puts both on the canvas. */
export function createLightFilm() {
  const sharp = createTarget(4)
  const fine = [createTarget(0), createTarget(0)]
  const near = [createTarget(0), createTarget(0)]
  const far = [createTarget(0), createTarget(0)]
  const targets = [sharp, ...fine, ...near, ...far]

  const blurUniforms = { source: { value: sharp.texture }, stride: { value: [0, 0] } }
  const developUniforms = {
    sharp: { value: sharp.texture },
    near: { value: near[0].texture },
    far: { value: far[0].texture },
    glow: { value: 1 },
  }
  const blur = createPass(blurFragment, blurUniforms)
  const develop = createPass(developFragment, developUniforms)

  const blurInto = (
    renderer: WebGLRenderer,
    source: WebGLRenderTarget,
    [result, between]: WebGLRenderTarget[],
  ) => {
    const steps = [
      { from: source, to: between, stride: [1 / result.width, 0] },
      { from: between, to: result, stride: [0, 1 / result.height] },
    ]
    for (const { from, to, stride } of steps) {
      blurUniforms.source.value = from.texture
      blurUniforms.stride.value = stride
      renderer.setRenderTarget(to)
      blur.render(renderer)
    }
  }

  return {
    resize(width: number, height: number) {
      const scaled = (size: number, scale: number) => Math.max(1, Math.round(size * scale))
      sharp.setSize(width, height)
      const sizes = [
        [fine, FINE_SCALE],
        [near, NEAR_SCALE],
        [far, FAR_SCALE],
      ] as const
      for (const [pair, scale] of sizes)
        pair.forEach((each) => each.setSize(scaled(width, scale), scaled(height, scale)))
    },
    /** Draws into the bottom left corner of the renderer's canvas. */
    render(renderer: WebGLRenderer, scene: Scene, camera: Camera, glow: number) {
      renderer.setRenderTarget(sharp)
      renderer.clear()
      renderer.render(scene, camera)
      blurInto(renderer, sharp, fine)
      blurInto(renderer, fine[0], near)
      blurInto(renderer, near[0], far)
      developUniforms.glow.value = glow
      renderer.setRenderTarget(null)
      renderer.setViewport(0, 0, sharp.width, sharp.height)
      develop.render(renderer)
    },
    dispose() {
      targets.forEach((each) => each.dispose())
      for (const pass of [blur, develop]) {
        pass.material.dispose()
        pass.dispose()
      }
    },
  }
}
