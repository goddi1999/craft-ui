import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'

import { SELECT_STATS, UNKNOWN } from './buddy-versus-select.constants'
import type {
  SelectFighter,
  SelectPicks,
  SelectStat,
  SelectStatKey,
  Side,
} from './buddy-versus-select.types'

export const otherSide = (side: Side): Side => (side === 0 ? 1 : 0)

/** Who has chosen this one, if anybody. */
export function ownerOf(picks: SelectPicks, id: string): Side | null {
  if (picks[0].includes(id)) return 0
  return picks[1].includes(id) ? 1 : null
}

/**
 * Takes the id out of a player's picks, or adds it while there is room. What the other player
 * has chosen cannot be taken.
 */
export function togglePick(picks: SelectPicks, side: Side, id: string, room: number): SelectPicks {
  const own = picks[side]
  const taken = picks[otherSide(side)].includes(id)
  const next = own.includes(id)
    ? own.filter((pick) => pick !== id)
    : taken || own.length >= room
      ? own
      : [...own, id]
  return side === 0 ? [next, picks[1]] : [picks[0], next]
}

export const samePicks = (a: SelectPicks, b: SelectPicks) => a[0] === b[0] && a[1] === b[1]

/** What each bar is full at: its own `max`, or the best in the roster. */
export function statMaxima(roster: readonly SelectFighter[]) {
  const best = (key: SelectStatKey) => Math.max(0, ...roster.map((one) => one.stats?.[key] ?? 0))
  return Object.fromEntries(
    SELECT_STATS.map((stat) => [stat.key, stat.max ?? best(stat.key)]),
  ) as Record<SelectStatKey, number>
}

/** 0 to 100: how full a bar is. An unknown value leaves it empty. */
export function statShare(value: number | undefined, max: number) {
  if (value === undefined || max <= 0) return 0
  return Math.min(100, Math.max(0, (value / max) * 100))
}

/** "42 h", "78 %", "7", or "?" when nobody knows. */
export function formatStat(stat: SelectStat, value: number | undefined) {
  if (value === undefined) return UNKNOWN
  return stat.unit ? `${value} ${stat.unit}` : String(value)
}

/** A character in words, for screen readers. */
export function describeFighter(fighter: SelectFighter) {
  const ratings = SELECT_STATS.map((stat) => {
    const value = fighter.stats?.[stat.key]
    return `${stat.label} ${value === undefined ? 'unknown' : formatStat(stat, value)}`
  })
  return [fighter.name, ...ratings].join(', ')
}

export const colorOf = (fighter: SelectFighter | null) =>
  fighter ? BUDDY_COLORS[fighter.color] : null
