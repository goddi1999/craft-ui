import * as THREE from 'three'

import { createFinishMaterials } from '@/components/ui/model-stage/stage'

import { CLOCK_COLORS } from '../alarm-clock.constants'
import type { ClockColor } from '../alarm-clock.types'

/** What a part is made of. `dark` is the same in every finish. */
export type Role = keyof (typeof CLOCK_COLORS)[ClockColor] | 'dark'

export type Materials = ReturnType<typeof createMaterials>

/** Every material of the clock: the finish, the clay, and the paper and ink of the mesh. */
export function createMaterials(first: ClockColor) {
  return createFinishMaterials<ClockColor, Exclude<Role, 'dark'>, 'dark'>({
    finishes: CLOCK_COLORS,
    first,
    painted: {
      shell: new THREE.MeshStandardMaterial({ roughness: 0.42 }),
      face: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
      hand: new THREE.MeshStandardMaterial({ roughness: 0.5 }),
      trim: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.6 }),
      accent: new THREE.MeshStandardMaterial({ roughness: 0.5 }),
      dark: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.6 }),
    },
  })
}
