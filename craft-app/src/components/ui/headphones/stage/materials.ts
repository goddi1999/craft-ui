import * as THREE from 'three'

import { HEADPHONE_COLORS } from '../headphones.constants'
import type { HeadphoneColor } from '../headphones.types'

/** What a part is made of. `dark` is the same in every finish. */
export type Role = keyof (typeof HEADPHONE_COLORS)[HeadphoneColor] | 'dark'

const TINTED = ['shell', 'plate', 'cushion', 'metal', 'mesh'] as const
/** Seconds a change of finish takes. */
const BLEND = 0.28
const CLAY = '#b9bcc2'
const PAPER = '#d6d8dc'
const INK = '#2b2e34'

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
  const weave = createWeave()
  // pushed back a little, so that lines drawn on a surface are not cut by it
  const behind = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }
  const painted: Record<Role, THREE.MeshStandardMaterial> = {
    shell: new THREE.MeshStandardMaterial({ roughness: 0.5, ...behind }),
    plate: new THREE.MeshStandardMaterial({ roughness: 0.42, ...behind }),
    cushion: new THREE.MeshStandardMaterial({ roughness: 0.92, ...behind }),
    metal: new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.55, ...behind }),
    mesh: new THREE.MeshStandardMaterial({ roughness: 1, map: weave, ...behind }),
    dark: new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.6, ...behind }),
  }
  const clay = new THREE.MeshStandardMaterial({ color: CLAY, roughness: 0.78, ...behind })
  const paper = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.9, ...behind })
  const ink = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.7 })

  for (const role of TINTED) painted[role].color.set(HEADPHONE_COLORS[first][role])
  let goal: HeadphoneColor = first
  let left = 0

  return {
    painted,
    clay,
    paper,
    ink,
    /** Starts the blend to another finish, or takes it at once. */
    setColor: (name: HeadphoneColor, animated: boolean) => {
      goal = name
      left = animated ? BLEND : 0
      if (!animated)
        for (const role of TINTED) painted[role].color.set(HEADPHONE_COLORS[name][role])
    },
    /** Moves the blend on by `delta` seconds. True while it is still under way. */
    step: (delta: number) => {
      if (left <= 0) return false
      // the share of the remaining way that this frame covers
      const share = Math.min(1, delta / left)
      left -= delta
      const colour = new THREE.Color()
      for (const role of TINTED) {
        painted[role].color.lerp(colour.set(HEADPHONE_COLORS[goal][role]), share)
      }
      return left > 0
    },
    dispose: () => {
      for (const material of Object.values(painted)) material.dispose()
      clay.dispose()
      paper.dispose()
      ink.dispose()
      weave.dispose()
    },
  }
}
