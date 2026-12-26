import * as THREE from 'three'

import { createFinishMaterials } from '@/components/ui/model-stage/stage'

import { TUBE_COLORS } from '../lip-tube.constants'
import type { TubeColor } from '../lip-tube.types'

/** What a part is made of. `sheer` is gloss in a thin layer: see-through where it is thin. */
export type Role = keyof (typeof TUBE_COLORS)[TubeColor] | 'sheer'

export type Materials = ReturnType<typeof createMaterials>

/** Gloss by how thick it lies: from `thin` to `thick` at `depth`, running out at the very `edge`. */
const SHEER = { depth: 0.085, thin: 0.42, thick: 0.94, deepen: 1.05, edge: 0.07 }

const createGloss = () =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 })

/**
 * Gloss that lets the ground through. Light goes in and out again, so a thick place takes more of
 * it away: it is deeper in colour and hides more. The height over the ground is the thickness.
 */
function createSheerGloss() {
  const material = createGloss()
  material.transparent = true
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vThickness;')
      .replace(
        '#include <project_vertex>',
        `vThickness = clamp(transformed.y / ${SHEER.depth.toFixed(3)}, 0.0, 1.0);
        #include <project_vertex>`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vThickness;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.0 + ${SHEER.deepen.toFixed(2)} * vThickness));
        diffuseColor.a = mix(${SHEER.thin.toFixed(2)}, ${SHEER.thick.toFixed(2)}, sqrt(vThickness))
          * smoothstep(0.0, ${SHEER.edge.toFixed(2)}, vThickness);`,
      )
  }
  return material
}

const FINISHES = Object.fromEntries(
  Object.entries(TUBE_COLORS).map(([name, colors]) => [name, { ...colors, sheer: colors.gloss }]),
) as Record<TubeColor, Record<Role, string>>

const createPlastic = () =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.46, sheen: 0.4, sheenRoughness: 0.5 })

/** Soft plastic for the tube and its crimp, harder plastic for the cap, wet gloss, a clear tip. */
export function createMaterials(first: TubeColor) {
  return createFinishMaterials<TubeColor, Role>({
    finishes: FINISHES,
    first,
    painted: {
      tube: createPlastic(),
      crimp: createPlastic(),
      cap: new THREE.MeshStandardMaterial({ roughness: 0.34 }),
      gloss: createGloss(),
      sheer: createSheerGloss(),
      // drawn after everything solid and without hiding it: the gloss shows through
      tip: new THREE.MeshPhysicalMaterial({
        // a little matt: a mirror finish would show the dark parts of the room along its edges
        roughness: 0.2,
        clearcoat: 0.3,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    },
  })
}
