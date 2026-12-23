import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react'

import { REACTION_MS, START } from './buddy-versus.constants'
import type { BuddyVersusProps, Side, VersusChange } from './buddy-versus.types'
import {
  isOver,
  otherSide,
  outcomeOf,
  pointsBetween,
  sameLevels,
  withPoints,
} from './buddy-versus.utils'

const SIDES = [0, 1] as const
const NO_CHANGE: VersusChange = { count: 0, points: [null, null] }

type UseVersusOptions = Pick<
  BuddyVersusProps,
  'players' | 'levels' | 'defaultLevels' | 'onLevelsChange' | 'onWin' | 'actionsRef'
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
}: UseVersusOptions) {
  const [ownLevels, setOwnLevels] = useState(defaultLevels)
  const levels = levelsProp ?? ownLevels

  const [seen, setSeen] = useState(levels)
  const [change, setChange] = useState(NO_CHANGE)
  if (!sameLevels(seen, levels)) {
    const fresh = isOver(seen) && sameLevels(levels, defaultLevels)
    setSeen(levels)
    setChange({
      count: change.count + 1,
      points: fresh ? NO_CHANGE.points : pointsBetween(seen, levels),
    })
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
    if (points === 0 || (isOver(from) && points < 0)) return
    const next = withPoints(from, side, points)
    if (sameLevels(from, next)) {
      // full already: nothing to add, but the buddy still answers
      setChange({ count: change.count + 1, points: side === 0 ? [0, null] : [null, 0] })
      return
    }
    commit(next)
  }

  const rematch = () => commit(defaultLevels)

  useImperativeHandle(actionsRef, () => ({
    change: (playerId, points) => {
      const side = SIDES.find((index) => players[index].id === playerId)
      if (side !== undefined) changeBy(side, points)
    },
    rematch,
  }))

  const winnerSide = SIDES.find(
    (side) => outcomeOf(levels[side], levels[otherSide(side)]) === 'won',
  )
  const winner = winnerSide === undefined ? null : players[winnerSide]
  const announce = useEffectEvent(() => {
    if (winner) onWin?.(winner)
  })
  useEffect(() => announce(), [winner?.id])

  return {
    levels,
    change,
    reacting: settled !== change.count,
    over: isOver(levels),
    winner,
    changeBy,
    rematch,
  }
}
