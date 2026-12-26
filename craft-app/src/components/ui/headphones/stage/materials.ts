import * as THREE from 'three'

import { createFinishMaterials } from '@/components/ui/model-stage/stage'

import { HEADPHONE_COLORS } from '../headphones.constants'
import type { HeadphoneColor } from '../headphones.types'

/** What a part is made of. `dark` is the same in every finish. */
export type Role = keyof (typeof HEADPHONE_COLORS)[HeadphoneColor] | 'dark'

/** The weave of the speaker cloth: dark dots, repeated. */
function createWeave() {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, size, size)
  context.fillStyle = '#6e6e6e'
  for (const [x, y] of [
    [8, 8],
    [24, 24],
  ]) {
    context.beginPath()
    context.arc(x, y, 5, 0, Math.PI * 2)
    context.fill()
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(16, 16)
  return map
}

export type Materials = ReturnType<typeof createMaterials>

/** Every material of the headphones: the finish, the clay, and the paper and ink of the mesh. */
export function createMaterials(first: HeadphoneColor) {
  return createFinishMaterials<HeadphoneColor, Exclude<Role, 'dark'>, 'dark'>({
    finishes: HEADPHONE_COLORS,
    first,
    painted: {
      shell: new THREE.MeshStandardMaterial({ roughness: 0.5 }),
      plate: new THREE.MeshStandardMaterial({ roughness: 0.42 }),
      cushion: new THREE.MeshStandardMaterial({ roughness: 0.92 }),
      metal: new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.55 }),
      mesh: new THREE.MeshStandardMaterial({ roughness: 1, map: createWeave() }),
      dark: new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.6 }),
    },
  })
}
