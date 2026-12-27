import * as THREE from 'three'

import type { HillRole } from '../hill-scene.types'
import type { InlayTexture } from './inlay-texture'
import type { Paint } from './paint'

type FeltOptions = {
  role: HillRole
  /** Leans the colour towards a second role by this share. */
  tint?: { role: HillRole; share: number }
  /** How rough the nap is: 0 is smooth. @default 1 */
  grain?: number
  /** The pale fluff along edges that turn away from the viewer. @default 0.3 */
  fluff?: number
  /** How much deeper, instead of greyer, the colour gets in the shade. @default 0.25 */
  depth?: number
  /** For shapes seen from all sides: the nap goes round them and an inlay stays on the front. */
  solid?: boolean
  /** Shapes let into the surface, in another colour. */
  inlay?: { role: HillRole; shape: InlayTexture }
  /** For a crown made of tufts: how much of it is left, from 1 to 0. It withers as it goes. */
  leaves?: { value: number }
}

const VERTEX_HEAD = /* glsl */ `
  attribute float occlusion;
  varying vec3 vFelt;
  varying float vOcclusion;
  #ifdef LEAVES
    attribute vec3 pivot;
    attribute float order;
    uniform float uLeaves;
  #endif
`
const FRAGMENT_HEAD = /* glsl */ `
  uniform sampler2D uGrainMap;
  uniform float uGrain;
  uniform float uFluff;
  uniform float uDepth;
  uniform vec3 uTint;
  uniform float uTintShare;
  varying vec3 vFelt;
  varying float vOcclusion;
  #ifdef LEAVES
    uniform float uLeaves;
    uniform vec3 uBark;
  #endif
  #ifdef INLAY
    uniform sampler2D uInlayMap;
    uniform vec4 uInlayBox;
    uniform float uInlayReach;
    uniform vec3 uInlay;
    /** x: distance to the inlay's edge, below 0 inside. y: distance to the nearest seam. */
    vec2 inlayAt(vec2 point) {
      #ifdef SOLID
        if (vFelt.z < 0.0) return vec2(uInlayReach);
      #endif
      vec2 raw = texture2D(uInlayMap, (point - uInlayBox.xy) / uInlayBox.zw).rg;
      return vec2(raw.x * 2.0 - 1.0, raw.y) * uInlayReach;
    }
  #endif
`

/**
 * Matt felt: MeshStandardMaterial with a nap, pale fluff at the edges, darker folds and inlays.
 * The nap lies flat on the picture, not on the shape, so its specks are the same size everywhere.
 */
export function createFeltMaterial(
  paint: Paint,
  { role, tint, grain = 1, fluff = 0.3, depth = 0.25, solid = false, inlay, leaves }: FeltOptions,
) {
  const material = new THREE.MeshStandardMaterial({ roughness: 1 })
  // the shared colour itself, not a copy: a new theme reaches the material without a rebuild
  material.color = paint.colors[role]
  if (inlay) material.defines.INLAY = ''
  if (solid) material.defines.SOLID = ''
  if (leaves) material.defines.LEAVES = ''
  const uniforms = {
    uGrainMap: { value: paint.grain },
    uGrain: { value: grain },
    uFluff: { value: fluff },
    uDepth: { value: depth },
    uTint: { value: paint.colors[tint?.role ?? role] },
    uTintShare: { value: tint?.share ?? 0 },
    ...(leaves && { uLeaves: leaves, uBark: { value: paint.colors.trunk } }),
    ...(inlay && {
      uInlayMap: { value: inlay.shape.texture },
      uInlayBox: { value: inlay.shape.box },
      uInlayReach: { value: inlay.shape.reach },
      uInlay: { value: paint.colors[inlay.role] },
    }),
  }

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      VERTEX_HEAD +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vFelt = position;
        vOcclusion = occlusion;
        #ifdef LEAVES
          // the body inside draws in first and leaves the tufts on their branches
          float kept = order < 0.0
            ? smoothstep(0.62, 1.0, uLeaves)
            : smoothstep(order, order + 0.08, uLeaves);
          transformed = mix(pivot, transformed, kept);
        #endif`,
      )
    shader.fragmentShader =
      FRAGMENT_HEAD +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec2 weave = vFelt.xy;
          #ifdef SOLID
            weave += vFelt.z * vec2(0.61, 0.37);
          #endif
          vec3 nap = texture2D(uGrainMap, weave / 180.0).rgb - 0.5;
          diffuseColor.rgb = mix(diffuseColor.rgb, uTint, uTintShare);
          #ifdef LEAVES
            diffuseColor.rgb = mix(diffuseColor.rgb, uBark, 0.38 * (1.0 - uLeaves));
          #endif
          #ifdef INLAY
            vec2 cut = inlayAt(vFelt.xy);
            float crisp = max(fwidth(cut.x), 0.35);
            diffuseColor.rgb = mix(uInlay, diffuseColor.rgb, smoothstep(-crisp, crisp, cut.x));
            // the fold where two pieces of felt meet
            float seam = min(abs(cut.x), cut.y);
            diffuseColor.rgb *= 1.0 - 0.22 * exp(-seam * seam / 1.6);
          #endif
          diffuseColor.rgb *= (1.0 + nap.b * 0.15 * uGrain) * (1.0 - vOcclusion);`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          normal.xy -= nap.xy * 0.4 * uGrain;
          #ifdef INLAY
            // both pieces round off towards the seam
            vec2 slope = vec2(
              inlayAt(vFelt.xy + vec2(1.0, 0.0)).x - inlayAt(vFelt.xy - vec2(1.0, 0.0)).x,
              inlayAt(vFelt.xy + vec2(0.0, 1.0)).x - inlayAt(vFelt.xy - vec2(0.0, 1.0)).x
            ) * 0.5;
            normal.xy -= slope * sign(cut.x) * 0.3 * exp(-cut.x * cut.x / 5.0);
          #endif
          normal = normalize(normal);`,
        )
        .replace(
          '#include <opaque_fragment>',
          `// light that bounces between fibres takes on their colour, so shade gets deeper, not greyer
          float most = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
          float lit = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)) / most;
          outgoingLight *= mix(diffuseColor.rgb / most, vec3(1.0), 1.0 - uDepth * (1.0 - smoothstep(0.35, 0.95, lit)));
          float edge = pow(1.0 - clamp(normal.z, 0.0, 1.0), 3.0);
          outgoingLight = mix(outgoingLight, outgoingLight * 1.1 + 0.2 * mix(diffuseColor.rgb, vec3(1.0), 0.45), edge * uFluff);
          #include <opaque_fragment>`,
        )
  }
  // every felt shares its program with the others that have, or do not have, an inlay
  material.customProgramCacheKey = () =>
    `felt-${inlay ? 'inlay' : 'plain'}-${solid ? 'solid' : 'flat'}-${leaves ? 'leaves' : 'whole'}`
  return material
}
