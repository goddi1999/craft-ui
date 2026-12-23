import { useEffect, useEffectEvent, useState } from 'react'

import type { BuddyWalk } from '@/components/ui/mushroom-buddy'

import { NO_PICKS, VERSUS_HOLD_MS } from './buddy-versus-select.constants'
import type {
  BuddyVersusSelectProps,
  SelectDraft,
  SelectFighter,
  SelectPhase,
  SelectPicks,
  SelectTeam,
  Side,
} from './buddy-versus-select.types'
import { otherSide, samePicks, togglePick } from './buddy-versus-select.utils'

type UseVersusSelectOptions = Required<
  Pick<BuddyVersusSelectProps, 'roster' | 'maxPartners' | 'poses'>
> &
  Pick<BuddyVersusSelectProps, 'defaultPicks' | 'onPicksChange' | 'onStart'>

/**
 * Who has chosen whom. One player chooses at a time; the cursor is the character the keys or the
 * mouse are on. Once a player has a character and the other has none, the turn passes on.
 */
export function useVersusSelect({
  roster,
  defaultPicks = NO_PICKS,
  maxPartners,
  poses,
  onPicksChange,
  onStart,
}: UseVersusSelectOptions) {
  const [picks, setPicks] = useState<SelectPicks>(defaultPicks)
  const [turn, setTurn] = useState<Side>(defaultPicks[0].length && !defaultPicks[1].length ? 1 : 0)
  const [cursorAt, setCursor] = useState(0)
  const [chosenPoses, setPoses] = useState<readonly [BuddyWalk, BuddyWalk]>([poses[0], poses[0]])
  const [phase, setPhase] = useState<SelectPhase>('choosing')

  const cursor = Math.min(cursorAt, roster.length - 1)
  const find = (id: string) => roster.find((fighter) => fighter.id === id)
  const draftOf = (side: Side): SelectDraft => {
    const [fighter = null, ...partners] = picks[side]
      .map(find)
      .filter((one): one is SelectFighter => one !== undefined)
    return { fighter, partners, pose: chosenPoses[side] }
  }
  const teams = [draftOf(0), draftOf(1)] as const
  const ready = teams[0].fighter !== null && teams[1].fighter !== null

  const toggle = (index: number) => {
    const fighter = roster[index]
    if (!fighter || phase !== 'choosing') return
    const next = togglePick(picks, turn, fighter.id, 1 + maxPartners)
    if (samePicks(picks, next)) return
    setPicks(next)
    onPicksChange?.(next)
    const other = otherSide(turn)
    // the character is chosen: now the other player needs one
    if (!picks[turn].length && !next[other].length) setTurn(other)
  }

  const drop = (side: Side, id: string) => {
    const next = togglePick(picks, side, id, 0)
    setPicks(next)
    onPicksChange?.(next)
  }

  const setPose = (side: Side, pose: BuddyWalk) =>
    setPoses(side === 0 ? [pose, chosenPoses[1]] : [chosenPoses[0], pose])

  const announce = useEffectEvent(() => {
    const [left, right] = teams
    if (!left.fighter || !right.fighter) return
    onStart?.([left as SelectTeam, right as SelectTeam])
  })
  useEffect(() => {
    if (phase !== 'versus') return
    const timer = window.setTimeout(announce, VERSUS_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [phase])

  return {
    picks,
    teams,
    turn,
    cursor,
    phase,
    ready,
    setTurn,
    setCursor,
    setPose,
    toggle,
    drop,
    start: () => ready && setPhase('versus'),
    back: () => setPhase('choosing'),
  }
}
