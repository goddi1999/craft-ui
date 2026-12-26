import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react'

import { REACTION_MS, START } from './buddy-versus.constants'
import type {
  BuddyVersusProps,
  Outcome,
  RoundResult,
  Side,
  VersusChange,
  VersusPhase,
} from './buddy-versus.types'
import { useMatchClock } from './use-match-clock'
import {
  isOver,
  pointsBetween,
  roundResultOf,
  sameLevels,
  standingOf,
  withPoints,
} from './buddy-versus.utils'

const SIDES = [0, 1] as const
const NO_CHANGE: VersusChange = { count: 0, points: [null, null] }

type UseVersusOptions = Pick<
  BuddyVersusProps,
  | 'players'
  | 'levels'
  | 'defaultLevels'
  | 'onLevelsChange'
  | 'onWin'
  | 'actionsRef'
  | 'duration'
  | 'rounds'
>

/**
 * The state of a match. A reaction follows from the levels themselves, so it plays the same way
 * whether a click, an action or the parent changed them.
 */
export function useVersus({
  players,
  levels: levelsProp,
  defaultLevels = START,
  onLevelsChange,
  onWin,
  actionsRef,
  duration,
  rounds = 1,
}: UseVersusOptions) {
  const [ownLevels, setOwnLevels] = useState(defaultLevels)
  const levels = levelsProp ?? ownLevels

  // the clock waits for the first point, and starts again with every start of a round
  const [started, setStarted] = useState(false)
  const [starts, setStarts] = useState(0)
  const seconds = useMatchClock(duration, started && !isOver(levels), starts)
  const timeUp = seconds === 0

  // the rounds before this one; the running one follows from the levels and the clock
  const [past, setPast] = useState<readonly RoundResult[]>([])
  const [asked, setAsked] = useState<'next' | 'rematch' | null>(null)

  const [seen, setSeen] = useState(levels)
  const [change, setChange] = useState(NO_CHANGE)
  const atStart = sameLevels(levels, defaultLevels)
  const changed = !sameLevels(seen, levels)
  // a parent that sets the levels back after the end starts a round as well
  if (atStart && (asked !== null || (changed && (isOver(seen) || timeUp)))) {
    const before = standingOf(past, roundResultOf(seen, timeUp), rounds)
    setPast(asked === 'rematch' || before.over ? [] : before.results)
    setAsked(null)
    setStarted(false)
    setStarts(starts + 1)
    setSeen(levels)
    setChange({ count: change.count + 1, points: NO_CHANGE.points })
  } else if (changed) {
    setSeen(levels)
    setStarted(true)
    setChange({ count: change.count + 1, points: pointsBetween(seen, levels) })
  }

  const [settled, setSettled] = useState(change.count)
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(change.count), REACTION_MS)
    return () => window.clearTimeout(timer)
  }, [change.count])

  // two changes in one handler add up, although neither has rendered yet
  const latest = useRef(levels)
  useEffect(() => {
    latest.current = levels
  })

  const commit = (next: typeof levels) => {
    latest.current = next
    // also when the parent keeps the levels: if it refuses the change, `latest` must go back
    setOwnLevels(next)
    onLevelsChange?.(next)
  }

  const changeBy = (side: Side, points: number) => {
    const from = latest.current
    if (points === 0 || timeUp || (isOver(from) && points < 0)) return
    const next = withPoints(from, side, points)
    if (sameLevels(from, next)) {
      // full already: nothing to add, but the buddy still answers
      setChange({ count: change.count + 1, points: side === 0 ? [0, null] : [null, 0] })
      return
    }
    commit(next)
  }

  const result = roundResultOf(levels, timeUp)
  const standing = standingOf(past, result, rounds)
  const phase: VersusPhase = standing.over ? 'over' : result === null ? 'running' : 'round-over'

  const start = (kind: 'next' | 'rematch') => {
    setAsked(kind)
    commit(defaultLevels)
  }
  const rematch = () => start('rematch')
  const nextRound = () => {
    if (phase === 'round-over') start('next')
  }

  useImperativeHandle(actionsRef, () => ({
    change: (playerId, points) => {
      const side = SIDES.find((index) => players[index].id === playerId)
      if (side !== undefined) changeBy(side, points)
    },
    nextRound,
    rematch,
  }))

  const winner = typeof standing.winner === 'number' ? players[standing.winner] : null
  const announce = useEffectEvent(() => {
    if (winner) onWin?.(winner)
  })
  useEffect(() => announce(), [winner?.id])

  // in the end the faces are about the match, not about its last round
  const decided = standing.over ? standing.winner : result
  const outcomeOf = (side: Side): Outcome =>
    typeof decided !== 'number' ? 'open' : decided === side ? 'won' : 'lost'

  return {
    levels,
    change,
    reacting: settled !== change.count,
    phase,
    round: phase === 'running' ? past.length + 1 : standing.results.length,
    wins: standing.wins,
    seconds,
    /** Who won what just ended, null for a draw or while it runs. */
    decidedBy: typeof decided === 'number' ? players[decided] : null,
    outcomeOf,
    changeBy,
    nextRound,
    rematch,
  }
}
