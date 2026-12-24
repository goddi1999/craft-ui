import * as THREE from 'three'

import { CLOCK_COLORS } from '../alarm-clock.constants'
import type { ClockColor } from '../alarm-clock.types'

/** What a part is made of. `dark` is the same in every finish. */
export type Role = keyof (typeof CLOCK_COLORS)[ClockColor] | 'dark'

const TINTED = ['shell', 'face', 'hand', 'trim', 'accent'] as const
/** Seconds a change of finish takes. */
const BLEND = 0.28
const CLAY = '#b9bcc2'
const PAPER = '#d6d8dc'
const INK = '#2b2e34'

export type Materials = ReturnType<typeof createMaterials>

/** Every material of the clock: the finish, the clay, and the paper and ink of the mesh. */
export function createMaterials(first: ClockColor) {
  // pushed back a little, so that lines drawn on a surface are not cut by it
  const behind = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }
  const painted: Record<Role, THREE.MeshStandardMaterial> = {
    shell: new THREE.MeshStandardMaterial({ roughness: 0.42, ...behind }),
    face: new THREE.MeshStandardMaterial({ roughness: 0.9, ...behind }),
    hand: new THREE.MeshStandardMaterial({ roughness: 0.5, ...behind }),
    trim: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.6, ...behind }),
    accent: new THREE.MeshStandardMaterial({ roughness: 0.5, ...behind }),
    dark: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.6, ...behind }),
  }
  const clay = new THREE.MeshStandardMaterial({ color: CLAY, roughness: 0.78, ...behind })
  const paper = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.9, ...behind })
  const ink = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.7 })

  for (const role of TINTED) painted[role].color.set(CLOCK_COLORS[first][role])
  let goal: ClockColor = first
  let left = 0

  return {
    painted,
    clay,
    paper,
    ink,
    /** Starts the blend to another finish, or takes it at once. */
    setColor: (name: ClockColor, animated: boolean) => {
      goal = name
      left = animated ? BLEND : 0
      if (!animated) {
        for (const role of TINTED) painted[role].color.set(CLOCK_COLORS[name][role])
      }
    },
    /** Moves the blend on by `delta` seconds. True while it is still under way. */
    step: (delta: number) => {
      if (left <= 0) return false
      // the share of the remaining way that this frame covers
      const share = Math.min(1, delta / left)
      left -= delta
      const colour = new THREE.Color()
      for (const role of TINTED) {
        painted[role].color.lerp(colour.set(CLOCK_COLORS[goal][role]), share)
      }
      return left > 0
    },
    dispose: () => {
      for (const material of Object.values(painted)) material.dispose()
      clay.dispose()
      paper.dispose()
      ink.dispose()
    },
  }
}
