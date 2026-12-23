import * as THREE from 'three'

import { STOOL_GRAIN, STOOL_WOODS } from '../wooden-stool.constants'
import type { StoolWood } from '../wooden-stool.types'

/*
 * Wood without a picture of wood. The colour comes from where a point lies inside the part, in the
 * part's own coordinates, so the grain stays on a part that moves and lines up over an edge:
 * growth rings around a core, bent by noise, fine fibres along the grain, and long soft streaks.
 * `uWoodGrain` turns the rings and fibres down to a clean, almost painted wood. The standard
 * material still does the light; only its colour and roughness are replaced.
 */

const NOISE = /* glsl */ `
  float woodHash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float woodNoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(woodHash(i), woodHash(i + vec3(1, 0, 0)), f.x),
          mix(woodHash(i + vec3(0, 1, 0)), woodHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(woodHash(i + vec3(0, 0, 1)), woodHash(i + vec3(1, 0, 1)), f.x),
          mix(woodHash(i + vec3(0, 1, 1)), woodHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`

/** Sets `woodBand` (0 early wood, 1 the dark late wood), `woodFibre`, `woodStreak`, `woodTint`. */
const GRAIN = /* glsl */ `
  vec3 p = vWood * uWoodUnit;
  float woodTint = 0.0;
  #ifdef WOOD_PLANK
    // boards glued side by side, each from another tree: the grain runs along x.
    // one glue line is at z = 0, where the seat breaks
    float board = floor(p.z / 0.46);
    float pick = woodHash(vec3(board, 3.0, 7.0));
    vec2 core = vec2(-1.1 - pick * 1.4, (board + 0.5) * 0.46 + (pick - 0.5) * 0.5);
    float bend = woodNoise(vec3(p.x * 0.7, p.y * 3.0, p.z * 3.0) + pick * 9.0) * 0.16;
    float rings = (length(p.yz - core) + bend) * (10.0 + pick * 6.0);
    vec3 along = vec3(p.x * 3.0, p.y * 90.0, p.z * 90.0);
    woodTint = (pick - 0.5) * 0.22;
  #else
    // a leg or a rail: the grain runs along y, the core a little off the middle
    float bend = woodNoise(vec3(p.x * 4.0, p.y * 0.8, p.z * 4.0)) * 0.1;
    float rings = (length(p.xz - vec2(0.03, -0.02)) + bend) * 34.0;
    vec3 along = vec3(p.x * 90.0, p.y * 3.0, p.z * 90.0);
  #endif
  float ring = fract(rings);
  // slow to darken and quick to end, as a year of growth does
  float woodBand = smoothstep(0.35, 0.9, ring) * (1.0 - smoothstep(0.93, 1.0, ring));
  float woodFibre = woodNoise(along);
  float woodStreak = woodNoise(along * 0.16) - 0.5;
`

/** The two materials of a stool, and the colour of its wood. */
export function createWood(first: StoolWood) {
  const uniforms = {
    uWoodLight: { value: new THREE.Color(STOOL_WOODS[first].light) },
    uWoodDark: { value: new THREE.Color(STOOL_WOODS[first].dark) },
    uWoodGrain: { value: STOOL_GRAIN.default as number },
    /** Turns a part's own units into shares of the seat's radius, so every size has the same grain. */
    uWoodUnit: { value: 1 },
  }

  const wood = (plank: boolean) => {
    // a satin varnish: a soft highlight on every sanded edge, no mirror
    const material = new THREE.MeshPhysicalMaterial({
      roughness: 0.56,
      clearcoat: 0.3,
      clearcoatRoughness: 0.34,
    })
    if (plank) material.defines.WOOD_PLANK = ''
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = `varying vec3 vWood;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vWood = position;',
      )
      shader.fragmentShader = `
        uniform vec3 uWoodLight;
        uniform vec3 uWoodDark;
        uniform float uWoodGrain;
        uniform float uWoodUnit;
        varying vec3 vWood;
        ${NOISE}
        ${shader.fragmentShader}`
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>\n${GRAIN}
          float woodDark = (woodBand * 0.7 + woodFibre * 0.3) * uWoodGrain;
          vec3 woodColor = mix(uWoodLight, uWoodDark, woodDark);
          diffuseColor.rgb = woodColor * (1.0 + woodTint * uWoodGrain + woodStreak * 0.14);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          // the dense late wood takes the varnish better
          `#include <roughnessmap_fragment>
          roughnessFactor *= 1.0 + (woodFibre * 0.12 - woodBand * 0.25) * uWoodGrain;`,
        )
    }
    // one callback, two shaders
    material.customProgramCacheKey = () => `wooden-stool-${plank ? 'plank' : 'dowel'}`
    return material
  }

  const plank = wood(true)
  const dowel = wood(false)

  return {
    plank,
    dowel,
    setWood: (name: StoolWood) => {
      uniforms.uWoodLight.value.set(STOOL_WOODS[name].light)
      uniforms.uWoodDark.value.set(STOOL_WOODS[name].dark)
    },
    /** 0 is plain, 1 is raw timber. */
    setGrain: (strength: number) => {
      uniforms.uWoodGrain.value = THREE.MathUtils.clamp(strength, 0, 1)
    },
    /** The radius of the seat, in the units the stool is built in. */
    setUnit: (radius: number) => {
      uniforms.uWoodUnit.value = 1 / radius
    },
    dispose: () => {
      plank.dispose()
      dowel.dispose()
    },
  }
}

export type Wood = ReturnType<typeof createWood>
