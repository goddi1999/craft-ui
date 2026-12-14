import type { CSSProperties } from 'react'

import { CHIP_FADE } from './chip-carousel.constants'
import type { ChipCarouselCardStatus, ChipCarouselColor } from './chip-carousel.types'

/** `value` wrapped into 0..len-1. */
export const wrap = (value: number, len: number) => (len > 0 ? ((value % len) + len) % len : 0)

/**
 * Steps from `current` to `index` the short way round the loop: negative is backwards.
 * With 10 items, going from 9 to 0 is +1, not -9.
 */
export function shortestOffset(index: number, current: number, len: number) {
  if (len === 0) return 0
  let d = wrap(index - current, len)
  if (d > len / 2) d -= len
  return d
}

export function cardStatus(offset: number): ChipCarouselCardStatus {
  if (offset === 0) return 'active'
  if (offset === -1) return 'prev'
  if (offset === 1) return 'next'
  return 'hidden'
}

/** Chips fade the further they are from the active one. */
export const chipOpacity = (offset: number) => Math.max(0, 1 - Math.abs(offset) * CHIP_FADE)

/**
 * True when a chip crossed the seam of the loop (it went off one end and came back at the
 * other) instead of moving along with the rest. Those jump with no animation.
 */
export function wrapsAround(index: number, current: number, previous: number, len: number) {
  const step = shortestOffset(current, previous, len)
  const moved = shortestOffset(index, current, len) - shortestOffset(index, previous, len)
  return moved !== -step
}

/** The accent as a `--chip-accent` variable, from the app's `--oklch-*` tokens. */
export const accentVars = (color: ChipCarouselColor) =>
  ({ '--chip-accent': `oklch(var(--oklch-${color}))` }) as CSSProperties
