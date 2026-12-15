import * as THREE from 'three'

import { BUDDY_COLORS } from '../mushroom-buddy.constants'
import type { BuddyColor } from '../mushroom-buddy.types'

/** Values shared by every material of one stage. */
export const createUniforms = () => ({
  /** Where the sweep stands, in pixels from the left: left of it is the blueprint. */
  uSweep: { value: 0 },
  uInk: { value: new THREE.Vector3(1, 1, 1) },
  uPaper: { value: new THREE.Vector3() },
})
export type StageUniforms = ReturnType<typeof createUniforms>

/*
 * Runs last, on display colours. Lines follow each shape's own grid and stay one pixel wide at any
 * distance, because they are measured with screen-space derivatives.
 */
const blueprint = (fill: number) => /* glsl */ `
  if (gl_FragCoord.x < uSweep) {
    vec2 perPixel = max(fwidth(vGrid), vec2(1e-5));
    vec2 toLine = abs(fract(vGrid - 0.5) - 0.5) / perPixel;
    vec2 room = 1.0 - smoothstep(0.12, 0.4, perPixel);
    float grid = max((1.0 - min(toLine.x, 1.0)) * room.x, (1.0 - min(toLine.y, 1.0)) * room.y);
    float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    float rim = smoothstep(0.34, 0.1, facing);
    float ink = max(max(grid * 0.5, rim * 0.95), ${fill.toFixed(2)}) + pow(1.0 - facing, 3.0) * 0.12;
    gl_FragColor = vec4(mix(uPaper, uInk, min(ink, 1.0)), 1.0);
  }
`

const readHex = (into: THREE.Vector3, hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16)
  into.set((value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255)
}

/** True ink swallows every shadow, so as a surface it is a dark grey. */
const surfaceColor = (color: BuddyColor) =>
  new THREE.Color(color === 'ink' ? '#3b3b3f' : BUDDY_COLORS[color])

const brightness = ({ r, g, b }: THREE.Color) => r * 0.2126 + g * 0.7152 + b * 0.0722

export function createMaterials(uniforms: StageUniforms) {
  /** A soft plastic that can also draw itself as a blueprint. `fill` is its ink on paper. */
  const vinyl = (fill: number, values: THREE.MeshPhysicalMaterialParameters = {}) => {
    const material = new THREE.MeshPhysicalMaterial({
      side: THREE.DoubleSide,
      roughness: 0.62,
      sheen: 0.35,
      sheenRoughness: 0.6,
      ...values,
    })
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        `attribute vec2 aGrid;\nvarying vec2 vGrid;\n${shader.vertexShader}`.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n  vGrid = aGrid;',
        )
      shader.fragmentShader =
        `uniform float uSweep;\nuniform vec3 uInk;\nuniform vec3 uPaper;\nvarying vec2 vGrid;\n${shader.fragmentShader}`.replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>\n${blueprint(fill)}`,
        )
    }
    // the same callback makes different shaders, which three.js cannot tell apart by itself
    material.customProgramCacheKey = () => `buddy-${fill}`
    return material
  }

  const body = vinyl(0)
  const hat = vinyl(0)
  const eye = vinyl(0.9, { roughness: 0.3, sheen: 0 })
  const mouth = vinyl(0.9, { roughness: 0.7, sheen: 0 })
  const surfaces = { body, hat, eye, mouth }
  const targets = {
    body: new THREE.Color(),
    hat: new THREE.Color(),
    eye: new THREE.Color(),
    mouth: new THREE.Color(),
  }
  const names = Object.keys(targets) as (keyof typeof targets)[]

  return {
    ...surfaces,
    setColors: (hatColor: BuddyColor, bodyColor: BuddyColor) => {
      targets.hat.copy(surfaceColor(hatColor))
      targets.body.copy(surfaceColor(bodyColor))
      targets.eye.set(brightness(targets.body) > 0.33 ? '#1c1c1f' : '#ffffff')
      targets.mouth.copy(targets.hat).multiplyScalar(hatColor === 'ink' ? 0.1 : 0.22)
    },
    /** Moves the colours a `share` of the way to the new ones. */
    fade: (share: number) =>
      names.forEach((name) => surfaces[name].color.lerp(targets[name], share)),
    setPaper: (paper: string, ink: string) => {
      readHex(uniforms.uPaper.value, paper)
      readHex(uniforms.uInk.value, ink)
    },
    dispose: () => names.forEach((name) => surfaces[name].dispose()),
  }
}
export type BuddyMaterials = ReturnType<typeof createMaterials>

/** The soft shadow on the ground. It thins out as the buddy jumps, and the blueprint has none. */
export const createGroundMaterial = (uniforms: StageUniforms) =>
  new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uStrength: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSweep;
      uniform float uStrength;
      varying vec2 vUv;
      void main() {
        if (gl_FragCoord.x < uSweep) discard;
        float away = length(vUv);
        gl_FragColor = vec4(vec3(0.0), (exp(-away * away * 5.0) - 0.0067) * 0.42 * uStrength);
      }
    `,
  })

/** A bright studio: white walls, a big soft light above and a strip on each side. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color(0.5, 0.5, 0.52)
  const panel = new THREE.PlaneGeometry(1, 1)
  const softbox = (
    power: number,
    width: number,
    height: number,
    ...at: [number, number, number]
  ) => {
    const light = new THREE.Mesh(
      panel,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(power, power, power),
        side: THREE.DoubleSide,
      }),
    )
    light.scale.set(width, height, 1)
    light.position.set(...at)
    light.lookAt(0, 0, 0)
    studio.add(light)
  }
  softbox(3.2, 9, 6, -2, 9, 4)
  softbox(2.6, 2.5, 8, -9, 2, -3)
  softbox(2.6, 2.5, 8, 9, 2, -3)
  const generator = new THREE.PMREMGenerator(renderer)
  const target = generator.fromScene(studio, 0.04, 0.1, 100)
  generator.dispose()
  panel.dispose()
  studio.traverse(
    (child) => child instanceof THREE.Mesh && (child.material as THREE.Material).dispose(),
  )
  return target
}
