import type { Dimensions } from '../geometry/dimensions'
import { onLid, type ViewSpec } from './views'

/** Every number that places the camera, the lid and the light. `x y z` is what the camera looks at. */
export const SIDES = [
  'turn',
  'lift',
  'zoom',
  'lid',
  'studio',
  'screen',
  'keys',
  'x',
  'y',
  'z',
] as const

export type Pose = Record<(typeof SIDES)[number], number>

export function poseFrom(spec: ViewSpec, d: Dimensions): Pose {
  const [x, y, z] = spec.focus(d, onLid(d, spec.lid))
  const { turn, lift, zoom, lid, studio, screen = 1, keys = 1 } = spec
  return { turn, lift, zoom, lid, studio, screen, keys, x, y, z }
}

const still = (): Pose => Object.fromEntries(SIDES.map((side) => [side, 0])) as Pose

/** How fast a morph settles. Higher is sooner: at 5 it has done 95 % after about a second. */
const SETTLE = 5
/** What is left of a morph below this cannot be seen. */
const DONE = 0.0005

/**
 * Carries the picture from one aim to the next. The gap between them is closed by a spring that
 * does not swing, and that starts with the speed the camera had. So a new aim, also in the middle
 * of a move, never makes a jump or a corner.
 */
export function createMorph() {
  let gap = still()
  let speed = still()
  let isOpen = false

  return {
    /** The picture was at `from`, moving at `velocity`; from now on it goes to `to`. */
    start: (from: Pose, velocity: Pose, to: Pose, aimVelocity: Pose = still()) => {
      for (const side of SIDES) {
        gap[side] = from[side] - to[side]
        speed[side] = velocity[side] - aimVelocity[side]
      }
      // the short way round
      gap.turn = ((((gap.turn + 180) % 360) + 360) % 360) - 180
      isOpen = true
    },
    stop: () => {
      gap = still()
      speed = still()
      isOpen = false
    },
    step: (delta: number) => {
      if (!isOpen) return
      const rest = Math.exp(-SETTLE * delta)
      isOpen = false
      for (const side of SIDES) {
        const pull = speed[side] + SETTLE * gap[side]
        gap[side] = (gap[side] + pull * delta) * rest
        speed[side] = (speed[side] - SETTLE * pull * delta) * rest
        if (Math.abs(gap[side]) > DONE || Math.abs(speed[side]) > DONE) isOpen = true
      }
    },
    /** `aim` with what is left of the gap. */
    over: (aim: Pose): Pose =>
      isOpen
        ? (Object.fromEntries(SIDES.map((side) => [side, aim[side] + gap[side]])) as Pose)
        : { ...aim },
    get isOpen() {
      return isOpen
    },
    still,
  }
}
