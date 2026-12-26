import type { BuddyExpression } from '@/components/ui/mushroom-buddy'

import { FULL, VERSUS_BOARDS, type KICKS } from './buddy-versus.constants'
import type {
  Outcome,
  RoundResult,
  Side,
  VersusBoardVariant,
  VersusChange,
  VersusLevels,
  VersusVariant,
} from './buddy-versus.types'

export const isBoard = (variant: VersusVariant): variant is VersusBoardVariant =>
  (VERSUS_BOARDS as readonly string[]).includes(variant)

/** Seconds as on a scoreboard: 75 is "01:15". */
export const toClock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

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

/** At 0 % a player has lost the round. Once the time is up, the one that is ahead has won it. */
export function roundResultOf([left, right]: VersusLevels, timeUp: boolean): RoundResult {
  if (left !== 0 && right !== 0 && !timeUp) return null
  if (left === right) return 'draw'
  return left > right ? 0 : 1
}

/** How many of `rounds` win the match: two of three. */
export const winsNeeded = (rounds: number) => Math.floor(rounds / 2) + 1

/**
 * Where the match stands after the rounds before and the current one. It ends as soon as one
 * player cannot be caught up with, or after the last round, which can leave a draw.
 */
export function standingOf(past: readonly RoundResult[], current: RoundResult, rounds: number) {
  const results = current === null ? past : [...past, current]
  const wins = [0, 1].map((side) => results.filter((result) => result === side).length)
  const [left, right] = wins
  const over =
    current !== null && (Math.max(left, right) >= winsNeeded(rounds) || results.length >= rounds)
  const winner: RoundResult = !over ? null : left === right ? 'draw' : left > right ? 0 : 1
  return { results, wins, over, winner }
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

/** The face between two changes: it knows the score, and how the match ended. */
export function moodOf(own: number, other: number, outcome: Outcome): BuddyExpression {
  if (outcome === 'lost') return 'teary'
  if (outcome === 'won') return 'laugh'
  if (own <= 30 && own <= other) return 'pleading'
  if (own < other) return 'angry'
  return own > other ? 'smug' : 'happy'
}
