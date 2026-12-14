import type { RollingCardAccent, RollingCardTier } from './rolling-card-stack.types'

/** Wraps any index into 0..count-1, so -1 is the last card. 0 when there are no cards. */
export function wrapIndex(index: number, count: number) {
  if (count <= 0) return 0
  return ((index % count) + count) % count
}

/** How far back a card sits: 0 is the top card. */
export function depthOf(index: number, active: number, count: number) {
  return wrapIndex(index - active, count)
}

/** The tier for a depth. Cards deeper than the tiers share the last one, hidden behind it. */
export function tierOf(tiers: readonly RollingCardTier[], depth: number) {
  return tiers[Math.min(depth, tiers.length - 1)]
}

/** The card's number as two digits or more: 01, 02 … 12. */
export function toOrdinal(index: number) {
  return String(index + 1).padStart(2, '0')
}

export function accentColor(accent: RollingCardAccent) {
  return `oklch(var(--oklch-${accent}))`
}
