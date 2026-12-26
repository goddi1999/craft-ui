import * as THREE from 'three'

import { createFinishMaterials } from '@/components/ui/model-stage/stage'

import { CONTROLLER_COLORS } from '../game-controller.constants'
import type { ControllerColor } from '../game-controller.types'

/** What a part is made of. `dark` is the same in every finish. */
export type Role = keyof (typeof CONTROLLER_COLORS)[ControllerColor] | 'dark'

export type Materials = ReturnType<typeof createMaterials>

/** Every material of the controller: the finish, the clay, and the paper and ink of the mesh. */
export function createMaterials(first: ControllerColor) {
  return createFinishMaterials<ControllerColor, Exclude<Role, 'dark'>, 'dark'>({
    finishes: CONTROLLER_COLORS,
    first,
    painted: {
      shell: new THREE.MeshStandardMaterial({ roughness: 0.56 }),
      button: new THREE.MeshStandardMaterial({ roughness: 0.38 }),
      stick: new THREE.MeshStandardMaterial({ roughness: 0.86 }),
      trim: new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }),
      dark: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.6 }),
    },
  })
}
