import { FALL, LEAVE } from './drop-tab-bar.constants'
import type { Point } from './drop-tab-bar.types'

/** The drop points where it is going and gets longer the faster it is. */
function pose(at: Point, velocity: Point, speed: number, opacity = 1): Keyframe {
  const turn = Math.atan2(velocity.y, velocity.x) - Math.PI / 2
  const stretch = 1 + 0.6 * speed
  return {
    transform: `translate(${at.x}px, ${at.y}px) rotate(${turn}rad) scale(${1 / Math.sqrt(stretch)}, ${stretch})`,
    opacity,
  }
}

/** A fall onto `target` from up and to one side. Height goes with t², so it only gets faster. */
export function fallFrames(target: Point, side: 1 | -1): Keyframe[] {
  return Array.from({ length: FALL.steps + 1 }, (_, step) => {
    const t = step / FALL.steps
    const at = {
      x: target.x - side * FALL.across * (1 - t),
      y: target.y - FALL.height * (1 - (0.25 * t + 0.75 * t * t)),
    }
    const velocity = { x: side * FALL.across, y: FALL.height * (0.25 + 1.5 * t) }
    return pose(at, velocity, t)
  })
}

/** Thrown up and away from `from`: fast at first, slowing, gone at the top. */
export function leaveFrames(from: Point, side: 1 | -1): Keyframe[] {
  return Array.from({ length: LEAVE.steps + 1 }, (_, step) => {
    const t = step / LEAVE.steps
    const rise = 1.7 * t - 0.7 * t * t
    const at = { x: from.x + side * LEAVE.across * t, y: from.y - LEAVE.height * rise }
    const velocity = { x: side * LEAVE.across, y: -LEAVE.height * (1.7 - 1.4 * t) }
    return pose(at, velocity, 1 - t, t < 0.7 ? 1 : (1 - t) / 0.3)
  })
}

export function centerOf(node: Element, within: Element): Point {
  const box = node.getBoundingClientRect()
  const frame = within.getBoundingClientRect()
  return { x: box.left + box.width / 2 - frame.left, y: box.top + box.height / 2 - frame.top }
}
