import type { BuddyExpression } from '@/components/ui/mushroom-buddy'

import { FULL, type KICKS } from './buddy-versus.constants'
import type { Outcome, Side, VersusChange, VersusLevels } from './buddy-versus.types'

export const otherSide = (side: Side): Side => (side === 0 ? 1 : 0)

const clampLevel = (level: number) => Math.min(FULL, Math.max(0, level))

export const withPoints = (levels: VersusLevels, side: Side, points: number): VersusLevels => {
  const level = clampLevel(levels[side] + points)
  return side === 0 ? [level, levels[1]] : [levels[0], level]
}

export const sameLevels = (a: VersusLevels, b: VersusLevels) => a[0] === b[0] && a[1] === b[1]

export const isOver = (levels: VersusLevels) => levels.includes(0)

/** What each side won or lost on the way from one pair of levels to the next. */
export const pointsBetween = (from: VersusLevels, to: VersusLevels): VersusChange['points'] => [
  to[0] === from[0] ? null : to[0] - from[0],
  to[1] === from[1] ? null : to[1] - from[1],
]

/** With its sign, as in "−10 %" and "+20 %". */
export const toPointsLabel = (points: number) => `${points < 0 ? '−' : '+'}${Math.abs(points)} %`

/** Says what a click on a player does. */
export const toClickLabel = (name: string, points: number) =>
  `${name}, ${points < 0 ? 'minus' : 'plus'} ${Math.abs(points)} percent`

export const outcomeOf = (own: number, other: number): Outcome => {
  if (own === 0) return 'lost'
  return other === 0 ? 'won' : 'open'
}

/** The face right after a change: the own one counts first, then what happened to the other. */
export function reactionOf(own: number | null, other: number | null): BuddyExpression | null {
  if (own !== null) return own < 0 ? 'surprised' : 'excited'
  if (other !== null) return other < 0 ? 'excited' : 'angry'
  return null
}

/** How the body answers a change; the speeds are in `KICKS`. */
export function kickOf(own: number | null, other: number | null): keyof typeof KICKS | null {
  if (own !== null) return own < 0 ? 'hit' : 'gain'
  if (other !== null) return other < 0 ? 'lunge' : 'flinch'
  return null
}

/** The face between two changes: it knows the score. */
export function moodOf(own: number, other: number): BuddyExpression {
  if (own === 0) return 'teary'
  if (other === 0) return 'laugh'
  if (own <= 30 && own <= other) return 'pleading'
  if (own < other) return 'angry'
  return own > other ? 'smug' : 'happy'
}
