import { MathUtils } from 'three'

/*
 * All movement is written as a pose at a time, so that any frame can be worked out on its own.
 *
 *   0.00  the hills start, back to front, 0.1 s apart: each shoots up, runs past its place and
 *         settles, tall while it rises and flat while it drops back
 *   0.45  the trees push through behind them, from left to right, and wobble on their feet
 *   0.35  the clouds sail in from both sides and slow down; they are the last to arrive
 *   2.60  everything stands; the idle takes over from here
 */
export const HILL_GAP = 0.1
export const TREE_AFTER = 0.5
export const CLOUD_START = 0.35
export const CLOUD_GAP = 0.09
export const CLOUD_TIME = 1.7

type Spring = { swing: number; damping: number }
/** Heavy: one clear overshoot. */
const HILL: Spring = { swing: 0.95, damping: 0.56 }
/** Light and rubbery: two or three wobbles. */
const TREE: Spring = { swing: 0.52, damping: 0.36 }

/** From 0 to 1 and past it. `swing` is the seconds of one wobble, `damping` how soon they end. */
function spring(time: number, { swing, damping }: Spring) {
  if (time <= 0) return 0
  // long still, and a finished scene is at the time Infinity, which has no cosine
  if (time > 9) return 1
  const pace = (Math.PI * 2) / swing
  const slowed = pace * Math.sqrt(1 - damping * damping)
  const fade = Math.exp(-damping * pace * time)
  return (
    1 - fade * (Math.cos(slowed * time) + ((damping * pace) / slowed) * Math.sin(slowed * time))
  )
}

/** Height, and the width that keeps the volume the same. */
const squash = (height: number) => ({ height, width: 1 / Math.sqrt(height) })

/** `risen` goes from 0, out of sight, to 1, in place. */
export function hillPose(time: number) {
  const risen = spring(time, HILL)
  const speed = (spring(time + 0.01, HILL) - spring(time - 0.01, HILL)) / 0.02
  return { risen, ...squash(1 + speed * 0.028) }
}

/** A tree comes out of the ground, and what is left of its speed goes into its height. */
export function treePose(time: number) {
  const { swing, damping } = TREE
  // the moment the spring first reaches its goal
  const slowed = ((Math.PI * 2) / swing) * Math.sqrt(1 - damping * damping)
  const arrived = (Math.PI - Math.acos(damping)) / slowed
  const at = spring(time, TREE)
  if (time < arrived) return { risen: at, ...squash(1 + 0.12 * Math.sin(Math.PI * at)) }
  return { risen: 1, ...squash(1 + (at - 1) * 0.85) }
}

/** 1 when it is still outside the picture, 0 in place. */
export const cloudPose = (time: number) => (1 - MathUtils.clamp(time / CLOUD_TIME, 0, 1)) ** 3

/** Seconds until nothing of a hill's or a tree's spring can be seen any more. */
export const HILL_TIME = 1.5
export const TREE_TIME = 1.15

/** A light wind that passes from left to right. `x` is where the tree stands, in scene units. */
export const sway = (time: number, x: number) =>
  0.016 * Math.sin(time * 0.95 - x * 0.006) + 0.007 * Math.sin(time * 1.63 - x * 0.011 + 1)

/** Clouds wander a few units around their place, each at its own time. */
export const drift = (time: number, phase: number) => ({
  x: 9 * Math.sin(time * 0.13 + phase * 2.1),
  y: 1.8 * Math.sin(time * 0.31 + phase * 1.3),
})
