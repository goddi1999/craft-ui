import * as THREE from 'three'

import type { ModelFinish } from '../xbox-controller.types'
import type { Finish } from '../geometry/parts'

/** Values shared by every material of one stage. */
export const createUniforms = () => ({
  /** Where the sweep stands, in pixels from the left: left of it is the drawing. */
  uSweep: { value: 0 },
  uInk: { value: new THREE.Vector3(1, 1, 1) },
  uPaper: { value: new THREE.Vector3() },
  uGlow: { value: new THREE.Vector3(0.9, 0.95, 1) },
  /** Brightness of the guide button, 0 to 1. */
  uLight: { value: 1 },
})
export type StageUniforms = ReturnType<typeof createUniforms>

const GRID_VERTEX = /* glsl */ `
  attribute vec2 aGrid;
  varying vec2 vGrid;
`

const DRAWING_PARS = /* glsl */ `
  uniform float uSweep;
  uniform vec3 uInk;
  uniform vec3 uPaper;
  varying vec2 vGrid;
`

/*
 * Runs last, on display colours. Grid lines stay one pixel wide at any distance because they are
 * measured with screen-space derivatives, and fade where they would crowd into a solid patch.
 */
const DRAWING_MAIN = /* glsl */ `
  if (gl_FragCoord.x < uSweep) {
    vec2 perPixel = max(fwidth(vGrid), vec2(1e-5));
    vec2 toLine = abs(fract(vGrid - 0.5) - 0.5) / perPixel;
    vec2 room = 1.0 - smoothstep(0.12, 0.4, perPixel);
    float grid = max((1.0 - min(toLine.x, 1.0)) * room.x, (1.0 - min(toLine.y, 1.0)) * room.y);
    float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    float rim = smoothstep(0.3, 0.06, facing);
    float ink = max(grid * 0.42, rim * 0.95) + pow(1.0 - facing, 3.0) * 0.14;
    gl_FragColor = vec4(mix(uPaper, uInk, min(ink, 1.0)), 1.0);
  }
`

/*
 * Tiny raised dots on the back of the grips. They follow the surface grid, so they do not stretch
 * around the sides, and they flatten out before they get too small for a pixel.
 */
const GRAIN = /* glsl */ `
  #ifdef GRAINED
  {
    vec2 cell = vGrid * 7.0;
    vec2 size = fwidth(cell);
    float height = smoothstep(0.5, 0.15, length(fract(cell) - 0.5));
    float amount = texture2D(bumpMap, vBumpMapUv).g * (1.0 - smoothstep(0.2, 0.5, max(size.x, size.y)));
    vec2 slope = vec2(dFdx(height), dFdy(height)) * amount * 0.4;
    normal = perturbNormalArb(-vViewPosition, normal, slope, faceDirection);
  }
  #endif
`

/** Teaches a built-in material the drawing look. */
function drawable<T extends THREE.MeshStandardMaterial>(material: T, uniforms: StageUniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = (GRID_VERTEX + shader.vertexShader).replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n  vGrid = aGrid;',
    )
    shader.fragmentShader = (DRAWING_PARS + shader.fragmentShader)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${GRAIN}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${DRAWING_MAIN}`)
  }
  // keeps the edge lines, which lie on the surface, in front of it
  material.polygonOffset = true
  material.polygonOffsetFactor = 1
  material.polygonOffsetUnits = 1
  return material
}

const TONES = {
  carbon: {
    collar: '#33363b',
    plastic: '#33363b',
    gloss: '#0f1114',
    rubber: '#17191c',
    glyph: '#b4bac3',
  },
  white: {
    collar: '#e4e5e7',
    plastic: '#e4e5e7',
    gloss: '#101215',
    rubber: '#191b1e',
    glyph: '#b4bac3',
  },
  red: {
    collar: '#b3121d',
    plastic: '#b3121d',
    gloss: '#111214',
    rubber: '#17181b',
    glyph: '#c9cdd3',
  },
} as const

/** One material per finish; shells and labelled parts get their textures on a copy. */
export function createMaterials(uniforms: StageUniforms) {
  const standard = (values: THREE.MeshPhysicalMaterialParameters) =>
    drawable(new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...values }), uniforms)

  /** The letters glow a little of their own, as if lit from below. */
  const letter = (color: string) =>
    standard({ color, emissive: color, emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 1 })

  const light = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSweep;
      uniform float uLight;
      uniform vec3 uInk;
      uniform vec3 uPaper;
      uniform vec3 uGlow;
      void main() {
        vec3 strip = mix(vec3(0.1, 0.105, 0.11), uGlow, uLight);
        gl_FragColor = vec4(gl_FragCoord.x < uSweep ? mix(uPaper, uInk, 0.7) : strip, 1.0);
      }
    `,
  })
  const halo = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSweep;
      uniform float uLight;
      uniform vec3 uGlow;
      varying vec2 vUv;
      void main() {
        if (gl_FragCoord.x < uSweep) discard;
        float near = max(0.0, 1.0 - length(vUv));
        // no alpha: the canvas is see-through, and the glow must not cover the page behind it
        gl_FragColor = vec4(uGlow * near * near * uLight * 0.2, 0.0);
      }
    `,
  })
  const materials = {
    shell: standard({ roughness: 0.5, bumpScale: 1.4 }),
    collar: standard({ roughness: 0.42 }),
    plastic: standard({ roughness: 0.46, bumpScale: 2 }),
    gloss: standard({ roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.1, bumpScale: 2 }),
    rubber: standard({ roughness: 0.7, bumpScale: 2.4 }),
    dark: standard({ color: '#050607', roughness: 0.6 }),
    glyph: standard({ roughness: 0.4 }),
    silver: standard({ color: '#767b83', roughness: 0.3, metalness: 0.85, clearcoat: 0.5 }),
    board: standard({ color: '#0f4a35', roughness: 0.75 }),
    metal: standard({ color: '#8b9098', roughness: 0.35, metalness: 0.9 }),
    cell: standard({ color: '#2f7d3a', roughness: 0.35, clearcoat: 0.6 }),
    'letter-Y': letter('#f2d11f'),
    'letter-B': letter('#e5261f'),
    'letter-A': letter('#3fce34'),
    'letter-X': letter('#2f8df0'),
    light,
    halo,
  } satisfies Record<Finish, THREE.Material>

  const setFinish = (finish: ModelFinish) => {
    const tones = TONES[finish]
    for (const name of ['collar', 'plastic', 'gloss', 'rubber', 'glyph'] as const) {
      materials[name].color.set(tones[name])
    }
  }
  return { ...materials, setFinish }
}

/** The edges of the drawing, only there on the drawing's side of the sweep. */
export const createEdgeMaterial = (uniforms: StageUniforms) =>
  new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSweep;
      uniform vec3 uInk;
      void main() {
        if (gl_FragCoord.x >= uSweep) discard;
        gl_FragColor = vec4(uInk, 1.0);
      }
    `,
  })

/** A dark studio: one broad soft light above, a cool strip on each side and one behind. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color(0.032, 0.035, 0.042)
  const panel = new THREE.PlaneGeometry(1, 1)
  const softbox = (
    power: number,
    tint: string,
    size: readonly [number, number],
    at: readonly [number, number, number],
  ) => {
    const mesh = new THREE.Mesh(
      panel,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(tint).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    )
    mesh.scale.set(size[0], size[1], 1)
    mesh.position.set(...at)
    mesh.lookAt(0, 0, 0)
    studio.add(mesh)
  }
  softbox(7, '#f1f5ff', [8, 3.5], [0, 9, 2])
  softbox(5, '#e6edff', [2.5, 8], [-9, 2, -2])
  softbox(5, '#e6edff', [2.5, 8], [9, 2, -2])
  softbox(6, '#eef2ff', [9, 2], [0, 4, -9])
  softbox(1.9, '#eef2fb', [9, 6], [2, 4, 9])
  // thin and bright: these draw the glints along glossy edges
  softbox(34, '#ffffff', [0.22, 7], [-5, 5, 6])
  softbox(26, '#f3f0ff', [0.22, 7], [6.5, 4, 4.5])
  softbox(30, '#ffffff', [7, 0.2], [0, 6.5, -6])
  softbox(1.2, '#dfe6f7', [8, 2], [0, -8, 4])
  const generator = new THREE.PMREMGenerator(renderer)
  const target = generator.fromScene(studio, 0.015, 0.1, 100)
  generator.dispose()
  panel.dispose()
  studio.traverse(
    (child) => child instanceof THREE.Mesh && (child.material as THREE.Material).dispose(),
  )
  return target
}
