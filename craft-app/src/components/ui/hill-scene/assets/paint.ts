import * as THREE from 'three'

import { THEME_ROLES } from '../hill-scene.constants'
import type { HillRole, HillTheme } from '../hill-scene.types'
import { createGrainTexture } from './grain-texture'

/** Seconds a change of theme takes. */
const BLEND = 0.6

export type Paint = {
  /** One live colour per role. Materials hold these very objects, so a change shows everywhere. */
  colors: Record<HillRole, THREE.Color>
  grain: THREE.DataTexture
  setTheme: (theme: HillTheme, animated: boolean) => void
  /** Moves a blend on by `delta` seconds. True while it is still under way. */
  step: (delta: number) => boolean
  dispose: () => void
}

/** The colours and the felt grain that all assets of one scene share. */
export function createPaint(theme: HillTheme): Paint {
  const read = (from: HillTheme) =>
    Object.fromEntries(
      THEME_ROLES.map((role) => [role, new THREE.Color(from[role])]),
    ) as Paint['colors']
  const colors = read(theme)
  const grain = createGrainTexture()
  let goal = read(theme)
  let left = 0

  return {
    colors,
    grain,
    setTheme: (next, animated) => {
      goal = read(next)
      left = animated ? BLEND : 0
      if (!animated) for (const role of THEME_ROLES) colors[role].copy(goal[role])
    },
    step: (delta) => {
      if (left <= 0) return false
      // the share of the remaining way that this frame covers
      const share = Math.min(1, delta / left)
      left -= delta
      for (const role of THEME_ROLES) colors[role].lerp(goal[role], share)
      return left > 0
    },
    dispose: () => grain.dispose(),
  }
}
