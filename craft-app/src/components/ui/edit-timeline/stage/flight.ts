import { flightCurve, noise } from '../edit-timeline.utils'

/** How big the pictures get when they leave the board. */
export const SPACE_SCALE = 2.1
const FIRST_DEPTH = 4.6
/** How much room each picture adds to the way. */
const STEP = 1.6
/** The part of the flight in which pictures pass the lens; the rest belongs to the last one. */
const PASSING = 0.9
const GOLDEN_ANGLE = 2.39996

export type Place = {
  x: number
  y: number
  /** How far in front of the camera it hangs when the flight starts. */
  depth: number
  pitch: number
  yaw: number
  roll: number
}

/**
 * Where each picture hangs in space, seen from the camera at the start of the flight. They wind
 * around the flight path like the steps of a spiral stair: every one passes close to the lens and
 * none blocks the way. The last one hangs straight ahead; the flight ends in front of it.
 */
export function planFlight(count: number, ratio: number, landing: number) {
  const last = FIRST_DEPTH + count * STEP
  const length = last - landing
  // on a tall screen they hang above and below instead of left and right
  const wide = Math.min(1.25, Math.max(0.55, ratio / 1.4))
  const places = Array.from({ length: count }, (_, index): Place => {
    // spaced by time, not by distance: where the camera is slower, they hang closer together
    const depth =
      FIRST_DEPTH + flightCurve((index / count) * PASSING) * (length - FIRST_DEPTH - 0.4)
    if (index === count - 1) return { x: 0, y: 0, depth: last, pitch: 0, yaw: 0, roll: 0 }
    const angle = 2.3 + index * GOLDEN_ANGLE
    const away = 0.9 + noise(index + 2) * 0.5
    const x = Math.cos(angle) * 2.9 * away * wide
    const y = (Math.sin(angle) * 2.05 * away) / Math.sqrt(wide)
    return {
      x,
      y,
      depth,
      pitch: y * 0.07 + (noise(index + 9) - 0.5) * 0.16,
      yaw: -x * 0.11 + (noise(index) - 0.5) * 0.2,
      roll: (noise(index + 4) - 0.5) * 0.3,
    }
  })
  return { places, last, length }
}
