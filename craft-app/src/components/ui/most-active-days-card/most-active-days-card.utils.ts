import type { ActiveDay } from './most-active-days-card.types'

/** Rank (1 = busiest) of the top `count` days by value; ties go to the earlier day. */
export function rankTopDays(days: ActiveDay[], count: number) {
  const ranked = [...days].sort((a, b) => b.value - a.value).slice(0, Math.max(0, count))
  return new Map(ranked.map((day, index) => [day.id, index + 1]))
}

export const ordinal = (rank: number) =>
  rank === 1
    ? 'Most active day'
    : `${rank === 2 ? '2nd' : rank === 3 ? '3rd' : `${rank}th`} most active`

export const defaultFormat = (value: number) => Math.round(value).toLocaleString()
