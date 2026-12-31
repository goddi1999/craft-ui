import * as THREE from 'three'

import { MARK_INKS, SURFACE_DARKS } from '@/lib/colors'

import { BUDDY_ACCENT, BUDDY_SKINS } from '../mushroom-buddy.constants'
import type { BuddyColor, BuddyEyeColor, BuddySkin } from '../mushroom-buddy.types'
import { NO_EDGE } from '../drawing/drawing.motion'
import { DRAWING_INKS } from '../drawing/drawing.constants'
import { createFuzz, createWool } from './wool'

const readHex = (into: THREE.Vector3, hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16)
  return into.set((value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255)
}
const hexVector = (hex: string) => readHex(new THREE.Vector3(), hex)

/** Values shared by every material of one stage. */
export const createUniforms = () => ({
  /** Where the sweep stands, in pixels from the left: left of it is the blueprint. */
  uSweep: { value: 0 },
  uInk: { value: new THREE.Vector3(1, 1, 1) },
  uPaper: { value: new THREE.Vector3() },
  /** Below this slanted edge the buddy is still a drawing; see `edgeForShader`. */
  uEdge: { value: new THREE.Vector3(...NO_EDGE) },
  uBoard: { value: hexVector(DRAWING_INKS.ground) },
  uChalk: { value: hexVector(DRAWING_INKS.shape) },
})
export type StageUniforms = ReturnType<typeof createUniforms>

/** Lines along the shape's own grid, 0 to 1. */
const GRID = /* glsl */ `
  float gridLines(vec2 grid) {
    vec2 perPixel = max(fwidth(grid), vec2(1e-5));
    vec2 toLine = abs(fract(grid - 0.5) - 0.5) / perPixel;
    vec2 room = 1.0 - smoothstep(0.12, 0.4, perPixel);
    return max((1.0 - min(toLine.x, 1.0)) * room.x, (1.0 - min(toLine.y, 1.0)) * room.y);
  }
`

/*
 * Runs last, on display colours. Lines follow each shape's own grid and stay one pixel wide at any
 * distance, because they are measured with screen-space derivatives.
 */
const blueprint = (fill: number) => /* glsl */ `
  if (gl_FragCoord.x < uSweep) {
    float grid = gridLines(vGrid);
    float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    float rim = smoothstep(0.34, 0.1, facing);
    float ink = max(max(grid * 0.5, rim * 0.95), ${fill.toFixed(2)}) + pow(1.0 - facing, 3.0) * 0.12;
    gl_FragColor = vec4(mix(uPaper, uInk, min(ink, 1.0)), 1.0);
  }
  if (dot(vec3(gl_FragCoord.xy, 1.0), uEdge) > 0.0) {
    float turned = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
    float chalk = 0.09 + gridLines(vGrid) * 0.17 + turned * turned * 0.1;
    gl_FragColor = mix(gl_FragColor, vec4(mix(uBoard, uChalk, chalk), 1.0), uDraft);
  }
`

/** True black swallows every shadow, so as surfaces the darkest colours are lighter. */
const SURFACES: Record<BuddySkin, string> = {
  ...BUDDY_SKINS,
  ...SURFACE_DARKS,
}
const surfaceColor = (color: BuddySkin) => new THREE.Color(SURFACES[color])

const EYES = MARK_INKS

const brightness = ({ r, g, b }: THREE.Color) => r * 0.2126 + g * 0.7152 + b * 0.0722

export const SURFACE_NAMES = ['body', 'hat', 'bill', 'eye', 'mouth'] as const
export type SurfaceName = (typeof SURFACE_NAMES)[number]
/** The colour of every surface. */
export type BuddyPalette = Record<SurfaceName, THREE.Color>

export function paletteOf(
  hatColor: BuddyColor,
  skin: BuddySkin,
  eyeColor: BuddyEyeColor = 'auto',
): BuddyPalette {
  const hat = surfaceColor(hatColor)
  const body = surfaceColor(skin)
  const contrasting = brightness(body) > 0.33 ? 'black' : 'white'
  return {
    body,
    hat,
    bill: hat.clone(),
    eye: new THREE.Color(EYES[eyeColor === 'auto' ? contrasting : eyeColor]),
    mouth: hat.clone().multiplyScalar(hatColor === 'ink' ? 0.1 : 0.22),
  }
}

/** Moves the colours of `from` a `share` of the way to `to`, and tells if they can still be told apart. */
export function mixPalette(from: BuddyPalette, to: BuddyPalette, share: number) {
  SURFACE_NAMES.forEach((name) => from[name].lerp(to[name], share))
  return SURFACE_NAMES.some((name) => {
    const [a, b] = [from[name], to[name]]
    return Math.max(Math.abs(a.r - b.r), Math.abs(a.g - b.g), Math.abs(a.b - b.b)) > 0.002
  })
}

export function createMaterials(uniforms: StageUniforms, anisotropy: number) {
  const wool = createWool(anisotropy)

  /** How much each surface is a drawing in front of the light, 0 to 1. */
  const drafts = {
    body: { value: 1 },
    hat: { value: 1 },
    bill: { value: 1 },
    eye: { value: 1 },
    mouth: { value: 1 },
    accent: { value: 1 },
  } satisfies Record<SurfaceName | 'accent', { value: number }>

  /** A matt surface that can also draw itself as a blueprint. `fill` is its ink on paper. */
  const vinyl = (
    name: keyof typeof drafts,
    fill: number,
    values: THREE.MeshPhysicalMaterialParameters = {},
  ) => {
    const material = new THREE.MeshPhysicalMaterial({
      side: THREE.DoubleSide,
      roughness: 0.62,
      sheen: 0.35,
      sheenRoughness: 0.6,
      ...values,
    })
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, { uDraft: drafts[name] })
      shader.vertexShader =
        `attribute vec2 aGrid;\nvarying vec2 vGrid;\n${shader.vertexShader}`.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n  vGrid = aGrid;',
        )
      shader.fragmentShader =
        `uniform float uSweep;\nuniform vec3 uInk;\nuniform vec3 uPaper;\nuniform vec3 uEdge;\nuniform vec3 uBoard;\nuniform vec3 uChalk;\nuniform float uDraft;\nvarying vec2 vGrid;\n${GRID}\n${shader.fragmentShader}`.replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>\n${blueprint(fill)}`,
        )
    }
    // the same callback makes different shaders, which three.js cannot tell apart by itself
    material.customProgramCacheKey = () => `buddy-${fill}`
    return material
  }

  const body = vinyl('body', 0)
  const hat = vinyl('hat', 0, {
    map: wool.map,
    bumpMap: wool.bumpMap,
    bumpScale: 5,
    roughness: 1,
    sheen: 1,
    sheenRoughness: 0.45,
  })
  const bill = vinyl('bill', 0)
  // matt: without a specular layer neither the lights nor the studio show up in the eyes
  const eye = vinyl('eye', 0.9, { roughness: 1, specularIntensity: 0, sheen: 0 })
  const mouth = vinyl('mouth', 0.9, { roughness: 0.7, sheen: 0 })
  const surfaces = { body, hat, bill, eye, mouth }
  // glossy, like the tears and Zs of a 3D emoji; always blue
  const accent = vinyl('accent', 0.9, { color: BUDDY_ACCENT, roughness: 0.3, sheen: 0 })
  let targets = paletteOf('ink', 'ink')

  const shown = paletteOf('ink', 'ink')
  let fuzz: ReturnType<typeof createFuzz>['material'] | undefined

  const paint = (palette: BuddyPalette) => {
    SURFACE_NAMES.forEach((name) => surfaces[name].color.copy(palette[name]))
    // loose fibres catch the light in the colour of the wool
    hat.sheenColor.copy(palette.hat)
    fuzz?.uniforms.uColor.value.copy(palette.hat)
  }

  return {
    ...surfaces,
    accent,
    /** Loose fibres in the colour of the hat, as a child for the shape they grow on. */
    fuzzOn: (surface: THREE.BufferGeometry) => {
      const { geometry, material } = createFuzz(surface, { ...uniforms, uDraft: drafts.hat })
      fuzz = material
      const fibres = new THREE.LineSegments(geometry, material)
      fibres.frustumCulled = false
      return fibres
    },
    setColors: (hatColor: BuddyColor, skin: BuddySkin, eyeColor: BuddyEyeColor) => {
      targets = paletteOf(hatColor, skin, eyeColor)
    },
    /** Which surfaces the light turns from a drawing into the toy, and how far they are one. */
    setDraft: (names: readonly SurfaceName[], amount: number) => {
      SURFACE_NAMES.forEach((name) => (drafts[name].value = names.includes(name) ? amount : 0))
      // tears and Zs are drawn along with the whole buddy only
      drafts.accent.value = names.length === SURFACE_NAMES.length ? amount : 0
    },
    /** Moves the colours a `share` of the way to the new ones. */
    fade: (share: number) => {
      mixPalette(shown, targets, share)
      paint(shown)
    },
    paint,
    setPaper: (paper: string, ink: string) => {
      readHex(uniforms.uPaper.value, paper)
      readHex(uniforms.uInk.value, ink)
    },
    dispose: () => {
      SURFACE_NAMES.forEach((name) => surfaces[name].dispose())
      accent.dispose()
      wool.dispose()
      fuzz?.dispose()
    },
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
