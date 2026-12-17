import * as THREE from 'three'

import { CLAUDE_COLORS } from '../claude-buddy.constants'
import type { ClaudeColor, ClaudeEyeColor } from '../claude-buddy.types'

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
    // only round edges have a rim: a flat side that is seen at an angle would fill up
    float rim = smoothstep(0.34, 0.1, facing) * step(0.001, length(fwidth(normalize(vNormal))));
    float ink = max(max(grid * 0.5, rim * 0.95), ${fill.toFixed(2)}) + pow(1.0 - facing, 3.0) * 0.12;
    gl_FragColor = vec4(mix(uPaper, uInk, min(ink, 1.0)), 1.0);
  }
`

const readHex = (into: THREE.Vector3, hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16)
  into.set((value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255)
}

/** True black swallows every shadow, so as surfaces the darkest colours are lighter. */
const SURFACES: Record<ClaudeColor, string> = {
  ...CLAUDE_COLORS,
  ink: '#3b3b3f',
  charcoal: '#57575f',
}
const surfaceColor = (color: ClaudeColor) => new THREE.Color(SURFACES[color])

const EYES = { white: '#ffffff', black: '#1c1c1f' } as const

const brightness = ({ r, g, b }: THREE.Color) => r * 0.2126 + g * 0.7152 + b * 0.0722

const SURFACE_NAMES = ['body', 'eye'] as const
/** The colour of every surface. */
type ClaudePalette = Record<(typeof SURFACE_NAMES)[number], THREE.Color>

function paletteOf(color: ClaudeColor, eyeColor: ClaudeEyeColor): ClaudePalette {
  const body = surfaceColor(color)
  const contrasting = brightness(body) > 0.15 ? 'black' : 'white'
  return { body, eye: new THREE.Color(EYES[eyeColor === 'auto' ? contrasting : eyeColor]) }
}

export function createMaterials(uniforms: StageUniforms) {
  /** A matt surface that can also draw itself as a blueprint. `fill` is its ink on paper. */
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
    material.customProgramCacheKey = () => `claude-buddy-${fill}`
    return material
  }

  const body = vinyl(0)
  // matt: without a specular layer neither the lights nor the studio show up in the eyes
  const eye = vinyl(0.9, { roughness: 1, specularIntensity: 0, sheen: 0 })
  const surfaces = { body, eye }
  let targets = paletteOf('claude', 'auto')

  return {
    ...surfaces,
    setColors: (color: ClaudeColor, eyeColor: ClaudeEyeColor) => {
      targets = paletteOf(color, eyeColor)
    },
    /** Moves the colours a `share` of the way to the new ones. */
    fade: (share: number) =>
      SURFACE_NAMES.forEach((name) => surfaces[name].color.lerp(targets[name], share)),
    setPaper: (paper: string, ink: string) => {
      readHex(uniforms.uPaper.value, paper)
      readHex(uniforms.uInk.value, ink)
    },
    dispose: () => SURFACE_NAMES.forEach((name) => surfaces[name].dispose()),
  }
}
export type ClaudeMaterials = ReturnType<typeof createMaterials>

/** The soft shadow on the ground. It thins out as he jumps, and the blueprint has none. */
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
