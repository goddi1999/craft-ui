import { useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { flushSync } from 'react-dom'

import { BounceNumber } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import { DEFAULT_POINTS } from './buddy-versus.constants'
import type { BuddyVersusProps, Side, VersusSideProps } from './buddy-versus.types'
import {
  isBoard,
  moodOf,
  otherSide,
  reactionOf,
  toPointsLabel,
  winsNeeded,
} from './buddy-versus.utils'
import { RoundButton } from './RoundButton'
import { useVersus } from './use-versus'
import { VersusBadge } from './VersusBadge'
import { VersusBoard } from './VersusBoard'
import { VersusCorner } from './VersusCorner'
import { VersusStrip } from './VersusStrip'

/**
 * Two buddies against each other, each with a battery or a glass of liquid in its own colour: on
 * big charge cards, together on one, on small ones, in one line for a navigation bar, or on a
 * scoreboard with a clock. Points come and go by a click, by `actionsRef` or by new `levels`; the
 * faces show the shock, the joy, who is ahead, and in the end who won. A match can take several
 * rounds.
 */
export function BuddyVersus({
  players,
  points = DEFAULT_POINTS,
  levels: levelsProp,
  defaultLevels,
  onLevelsChange,
  onWin,
  rounds = 1,
  duration,
  clock = true,
  badge = true,
  actionsRef,
  interactive = true,
  variant = 'card',
  meter = 'battery',
  labels = 'all',
  orientation = 'horizontal',
  hint,
  className,
  ...props
}: BuddyVersusProps) {
  const reduced = useReducedMotion() === true
  const root = useRef<HTMLDivElement>(null)
  const {
    levels,
    change,
    reacting,
    phase,
    round,
    wins,
    seconds,
    decidedBy,
    outcomeOf,
    changeBy,
    nextRound,
    rematch,
  } = useVersus({
    players,
    levels: levelsProp,
    defaultLevels,
    onLevelsChange,
    onWin,
    actionsRef,
    duration,
    rounds,
  })
  const over = phase !== 'running'

  const handleContinue = () => {
    // the button goes away, so the focus moves on to the first player, once that can take it again
    flushSync(phase === 'over' ? rematch : nextRound)
    root.current?.querySelector('button')?.focus({ preventScroll: true })
  }

  const faceOf = (side: Side) => {
    const other = otherSide(side)
    const reaction = reacting ? reactionOf(change.points[side], change.points[other]) : null
    return reaction ?? moodOf(levels[side], levels[other], outcomeOf(side))
  }

  const sideProps = (side: Side): VersusSideProps => ({
    player: players[side],
    side,
    level: levels[side],
    meter,
    points,
    expression: faceOf(side),
    outcome: outcomeOf(side),
    rounds: rounds > 1 ? { won: wins[side], needed: winsNeeded(rounds) } : null,
    change,
    interactive,
    disabled: over,
    reduced,
    onSelect: () => changeBy(side, points),
  })

  const result = {
    running: null,
    'round-over': decidedBy ? `${decidedBy.name} wins round ${round}` : `Round ${round} is a draw`,
    over: decidedBy ? `${decidedBy.name} wins!` : 'Draw!',
  }[phase]
  const rootProps = {
    ref: root,
    'data-slot': 'buddy-versus',
    'data-variant': variant,
    'data-meter': meter,
    'data-orientation': orientation,
    ...props,
  }

  if (isBoard(variant)) {
    return (
      <VersusBoard
        {...rootProps}
        className={className}
        variant={variant}
        sides={[sideProps(0), sideProps(1)]}
        labels={labels}
        reacting={reacting}
        seconds={seconds}
        phase={phase}
        round={rounds > 1 ? round : null}
        clock={clock}
        badge={badge}
        onContinue={handleContinue}
      >
        <p aria-live="polite" className="sr-only">
          {result}
        </p>
      </VersusBoard>
    )
  }

  if (variant !== 'card') {
    const bar = variant === 'bar'
    const single = variant === 'single'
    const stacked = !bar && orientation === 'vertical'
    // without a badge, just enough room for the button that floats there
    const gap = badge ? 'gap-1' : bar ? 'gap-9' : 'gap-3'
    const strip = { size: variant, labels, reacting, stacked }
    return (
      // always dark, as the charge cards are, so the light of the batteries shows on any page
      <div
        {...rootProps}
        className={cn(
          'dark @container w-full text-foreground',
          stacked ? (single ? 'max-w-sm' : 'max-w-64') : bar ? 'max-w-md' : 'max-w-lg',
          single && 'rounded-[2rem] bg-card p-1 ring-1 ring-foreground/8',
          bar && 'rounded-full bg-background px-2 ring-1 ring-foreground/10',
          className,
        )}
      >
        <div className={cn('relative flex items-center', stacked ? 'flex-col items-stretch' : gap)}>
          <VersusStrip {...sideProps(0)} {...strip} />
          <VersusBadge
            shown={badge}
            phase={phase}
            onContinue={handleContinue}
            className="size-9 self-center"
            // between the cards it stands on the page, not on the dark
            textClassName={variant === 'compact' ? 'text-neutral-500' : undefined}
          />
          <VersusStrip {...sideProps(1)} {...strip} />
        </div>
        <p aria-live="polite" className="sr-only">
          {result}
        </p>
      </div>
    )
  }

  const clickHint = interactive ? (
    <>
      Click a buddy to {points < 0 ? 'hit' : 'charge'} it
      <BounceNumber
        value={points}
        format={toPointsLabel}
        className="text-xl font-semibold text-foreground"
      />
    </>
  ) : null

  return (
    <div {...rootProps} className={cn('@container w-full max-w-2xl', className)}>
      <div className="flex items-end justify-center gap-3 pt-14 @lg:gap-6">
        <VersusCorner {...sideProps(0)} orientation={orientation} />
        <VersusCorner {...sideProps(1)} orientation={orientation} />
      </div>

      {/* keeps its height, so the cards do not move when it is over */}
      <div className="mt-6 flex h-10 items-center justify-center gap-4">
        <p aria-live="polite" className="text-lg font-medium">
          {result}
        </p>
        {over ? (
          <RoundButton kind={phase === 'over' ? 'rematch' : 'next'} onClick={handleContinue} />
        ) : (
          <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
            {hint ?? clickHint}
          </p>
        )}
      </div>
    </div>
  )
}
