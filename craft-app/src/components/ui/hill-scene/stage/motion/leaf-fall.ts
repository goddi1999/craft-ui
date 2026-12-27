/*
 * Leaves let go and flutter down.
 *
 *   0.00  the tree shivers, and the loosest leaves come off
 *   2.20  the last one lets go: only wood is left
 *   +1.8  the last leaf has landed; they lie under the tree until it grows new ones
 */
export const SHED_TIME = 2.2
export const REGROW_TIME = 1.3
/** The longest a leaf is in the air. */
export const FLUTTER_TIME = 2
const SHIVER_TIME = 0.7

export type LeafPose = {
  /** Sideways from the straight line between the two ends. */
  swing: number
  /** 0 on the tree, 1 on the ground. */
  down: number
  /** Turn in the picture, in radians. */
  roll: number
  /** 1 lies flat. */
  flat: number
}

/** `seconds` is how long this one takes, `phase` where in its swing it starts. */
export function leafFall(time: number, seconds: number, phase: number): LeafPose {
  const share = Math.min(1, Math.max(0, time / seconds))
  // it drops for a moment, then the air carries it at an even speed
  const fall = share < 0.12 ? (share * share) / 0.24 : share - 0.06
  const angle = phase + time * 5.2
  // the swing opens as it comes off and closes as it lands
  const open = Math.min(1, share * 5) * Math.min(1, (1 - share) * 6)
  return {
    swing: 7.5 * open * Math.sin(angle),
    // each swing ends a little higher, like a pendulum
    down: Math.min(1, fall / 0.94) - 0.025 * open * Math.cos(angle * 2),
    roll: 0.95 * open * Math.cos(angle) + phase,
    flat: Math.max(0, share * 4 - 3),
  }
}

/** A small, fast tremble before the leaves come off, in radians. */
export const shiver = (time: number) =>
  time <= 0 || time >= SHIVER_TIME
    ? 0
    : 0.035 * Math.sin(time * 38) * Math.sin((time / SHIVER_TIME) * Math.PI)
