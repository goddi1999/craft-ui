import type { CSSProperties } from 'react'

import { EASE_OUT } from './drafting-cursor.constants'
import type {
  DraftingCursorOrigin,
  DraftingCursorUnits,
  DraftingMeasurement,
  DraftingPoint,
} from './drafting-cursor.types'

export type Size = { width: number; height: number }

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** The origin in px from the top-left corner. */
export const originOf = (origin: DraftingCursorOrigin, size: Size): DraftingPoint =>
  origin === 'center' ? { x: size.width / 2, y: size.height / 2 } : { x: 0, y: 0 }

/** One axis value as shown to people: rounded px, or percent of that axis. */
export function formatAxis(value: number, extent: number, units: DraftingCursorUnits) {
  if (units === 'percent') return `${Math.round((value / Math.max(1, extent)) * 100)}`
  return `${Math.round(value)}`
}

export const unitSuffix = (units: DraftingCursorUnits) => (units === 'percent' ? '%' : 'px')

export function measure(from: DraftingPoint, to: DraftingPoint): DraftingMeasurement {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const angle = length === 0 ? 0 : (Math.atan2(Math.abs(dy), Math.abs(dx)) * 180) / Math.PI
  return { from, to, length, angle }
}

/** Length shown on the pill: px, or percent of the area's diagonal. */
export function formatLength(length: number, size: Size, units: DraftingCursorUnits) {
  if (units === 'percent') {
    return `${Math.round((length / Math.max(1, Math.hypot(size.width, size.height))) * 100)}`
  }
  return `${Math.round(length)}`
}

/** Ruler tick positions in px from the area's edge, with their value relative to the origin. */
export function rulerTicks(extent: number, origin: number, spacing: number) {
  const step = Math.max(2, spacing)
  const ticks: { at: number; value: number; rank: 0 | 1 | 2 }[] = []
  const first = Math.ceil(-origin / step)
  const last = Math.floor((extent - origin) / step)
  for (let i = first; i <= last; i++) {
    const at = origin + i * step
    if (at < 0.5 || at > extent - 0.5) continue
    const rank = i % 10 === 0 ? 2 : i % 5 === 0 ? 1 : 0
    ticks.push({ at, value: i * step, rank })
  }
  return ticks
}

/**
 * The autoplay pointer: a slow Lissajous glide inside the middle of the area.
 * `t` is seconds of autoplay time; the result is in px.
 */
export function autoplayPoint(t: number, size: Size): DraftingPoint {
  const x = 0.5 + 0.3 * Math.sin(t * 0.55 + 0.4) + 0.06 * Math.sin(t * 1.7)
  const y = 0.5 + 0.26 * Math.sin(t * 0.83 + 1.2) + 0.05 * Math.cos(t * 1.3)
  return { x: x * size.width, y: y * size.height }
}

/** Opacity with separate in/out timings, so leaving can be quicker than arriving. */
export const fade = (
  visible: boolean,
  inMs: number,
  outMs: number,
  inDelayMs = 0,
): CSSProperties => ({
  opacity: visible ? 1 : 0,
  transition: `opacity ${visible ? inMs : outMs}ms ${EASE_OUT} ${visible ? inDelayMs : 0}ms`,
})
