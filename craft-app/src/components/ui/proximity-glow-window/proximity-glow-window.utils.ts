import type { MotionValue } from 'motion/react'
import type { KeyboardEvent } from 'react'

import { KEY_STEP } from './proximity-glow-window.constants'

export type Rect = { left: number; top: number; width: number; height: number }

/** Distance from a point to a rectangle's edge; 0 when the point is inside. */
export function distanceToRect(x: number, y: number, rect: Rect) {
  const dx = Math.max(rect.left - x, 0, x - (rect.left + rect.width))
  const dy = Math.max(rect.top - y, 0, y - (rect.top + rect.height))
  return Math.hypot(dx, dy)
}

/**
 * How one light falls on the border: its strength (eased, 0–1) and the radius of the gradient,
 * which grows as the light closes in so a near icon lights a longer stretch of the edge.
 */
export function lightFor(distance: number, reach: number) {
  const linear = Math.min(1, Math.max(0, 1 - distance / reach))
  const strength = linear ** 2
  const spread = 16 + 104 * linear
  const radius = distance + spread
  return { strength, radius, edge: distance / radius }
}

export type Offset = { x: MotionValue<number>; y: MotionValue<number> }

/** Arrow keys nudge an offset; Shift moves three times as far. Returns true when handled. */
export function nudge(event: KeyboardEvent, offset: Offset) {
  const step = event.shiftKey ? KEY_STEP * 3 : KEY_STEP
  const moves: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  }
  const move = moves[event.key]
  if (!move) return false
  event.preventDefault()
  offset.x.set(offset.x.get() + move[0])
  offset.y.set(offset.y.get() + move[1])
  return true
}
