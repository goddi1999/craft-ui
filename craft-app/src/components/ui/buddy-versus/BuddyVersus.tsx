import { RotateCcw } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { cn } from '@/lib/utils'

import { DEFAULT_DAMAGE, FULL, REACTION_MS } from './buddy-versus.constants'
import type { BuddyVersusProps, Hit, Side } from './buddy-versus.types'
import { moodOf, otherSide, outcomeOf } from './buddy-versus.utils'
import { VersusCorner } from './VersusCorner'

const SIDES = [0, 1] as const
const NO_HIT: Hit = { count: 0, victim: 0 }

/**
 * Two buddies against each other, each on a charge card in its own colour. Both start at 100 %;
 * a click on one is a hit and costs it 10 %. The faces show the shock, the joy about it, who is
 * ahead, and in the end who won.
 */
export function BuddyVersus({
  players,
  damage = DEFAULT_DAMAGE,
  onHit,
  onWin,
  className,
  ...props
}: BuddyVersusProps) {
  const reduced = useReducedMotion() === true
  const [levels, setLevels] = useState<readonly [number, number]>([FULL, FULL])
  const [hit, setHit] = useState(NO_HIT)
  const [reacting, setReacting] = useState(false)
  const timer = useRef(0)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const loser = SIDES.find((side) => levels[side] === 0)
  const winner = loser === undefined ? null : players[otherSide(loser)]

  const handleHit = (victim: Side) => {
    if (winner) return
    const level = Math.max(0, levels[victim] - damage)
    setLevels(victim === 0 ? [level, levels[1]] : [levels[0], level])
    setHit({ count: hit.count + 1, victim })
    setReacting(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setReacting(false), REACTION_MS)
    onHit?.(players[victim], level)
    if (level === 0) onWin?.(players[otherSide(victim)])
  }

  const handleRematch = () => {
    window.clearTimeout(timer.current)
    // the button goes away, so the focus moves on to the first card, once that can take it again
    flushSync(() => {
      setReacting(false)
      setLevels([FULL, FULL])
      setHit(NO_HIT)
    })
    root.current?.querySelector('button')?.focus({ preventScroll: true })
  }

  const faceOf = (side: Side) => {
    if (reacting) return hit.victim === side ? 'surprised' : 'excited'
    return moodOf(levels[side], levels[otherSide(side)])
  }

  return (
    <div
      ref={root}
      data-slot="buddy-versus"
      className={cn('@container w-full max-w-2xl', className)}
      {...props}
    >
      <div className="flex items-end gap-3 pt-14 @lg:gap-6">
        {SIDES.map((side) => (
          <VersusCorner
            key={players[side].id}
            player={players[side]}
            side={side}
            level={levels[side]}
            damage={damage}
            expression={faceOf(side)}
            outcome={outcomeOf(levels[side], levels[otherSide(side)])}
            hit={hit}
            over={winner !== null}
            reduced={reduced}
            onHit={() => handleHit(side)}
          />
        ))}
      </div>

      {/* keeps its height, so the cards do not move when it is over */}
      <div className="mt-6 flex h-10 items-center justify-center gap-4">
        <p aria-live="polite" className="text-lg font-medium">
          {winner ? `${winner.name} wins!` : ''}
        </p>
        {winner ? (
          <button
            type="button"
            onClick={handleRematch}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-[opacity,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] starting:scale-95 starting:opacity-0"
          >
            <RotateCcw aria-hidden className="size-4" />
            Rematch
          </button>
        ) : (
          <p className="text-sm text-muted-foreground">Click a buddy to hit it</p>
        )}
      </div>
    </div>
  )
}
