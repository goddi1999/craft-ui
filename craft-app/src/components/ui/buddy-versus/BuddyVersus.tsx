import { useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { flushSync } from 'react-dom'

import { BounceNumber } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import { DEFAULT_POINTS } from './buddy-versus.constants'
import type { BuddyVersusProps, Side, VersusSideProps } from './buddy-versus.types'
import { moodOf, otherSide, outcomeOf, reactionOf, toPointsLabel } from './buddy-versus.utils'
import { RematchButton } from './RematchButton'
import { useVersus } from './use-versus'
import { VersusCorner } from './VersusCorner'
import { VersusStrip } from './VersusStrip'

/**
 * Two buddies against each other, each with a battery or a glass of liquid in its own colour: on
 * big charge cards, together on one, on small ones, or in one line for a navigation bar. Points come and go by a click, by `actionsRef`
 * or by new `levels`; the faces show the shock, the joy, who is ahead, and in the end who won.
 */
export function BuddyVersus({
  players,
  points = DEFAULT_POINTS,
  levels: levelsProp,
  defaultLevels,
  onLevelsChange,
  onWin,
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
  const { levels, change, reacting, over, winner, changeBy, rematch } = useVersus({
    players,
    levels: levelsProp,
    defaultLevels,
    onLevelsChange,
    onWin,
    actionsRef,
  })

  const handleRematch = () => {
    // the button goes away, so the focus moves on to the first player, once that can take it again
    flushSync(rematch)
    root.current?.querySelector('button')?.focus({ preventScroll: true })
  }

  const faceOf = (side: Side) => {
    const other = otherSide(side)
    const reaction = reacting ? reactionOf(change.points[side], change.points[other]) : null
    return reaction ?? moodOf(levels[side], levels[other])
  }

  const sideProps = (side: Side): VersusSideProps => ({
    player: players[side],
    side,
    level: levels[side],
    meter,
    points,
    expression: faceOf(side),
    outcome: outcomeOf(levels[side], levels[otherSide(side)]),
    change,
    interactive,
    disabled: over,
    reduced,
    onSelect: () => changeBy(side, points),
  })

  const result = winner ? `${winner.name} wins!` : over ? 'Draw!' : null
  const rootProps = {
    ref: root,
    'data-slot': 'buddy-versus',
    'data-variant': variant,
    'data-meter': meter,
    'data-orientation': orientation,
    ...props,
  }

  if (variant !== 'card') {
    const bar = variant === 'bar'
    const single = variant === 'single'
    const stacked = !bar && orientation === 'vertical'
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
        <div className={cn('flex items-center', stacked ? 'flex-col items-stretch' : 'gap-1')}>
          <VersusStrip {...sideProps(0)} {...strip} />
          {/* keeps its size, so nothing moves when it is over */}
          <div className="grid size-9 shrink-0 place-items-center self-center">
            {over ? (
              <RematchButton iconOnly onClick={handleRematch} />
            ) : (
              <span
                aria-hidden
                className={cn(
                  'text-xs font-semibold tracking-wide',
                  // between the cards it stands on the page, not on the dark
                  variant === 'compact' ? 'text-[#737373]' : 'text-muted-foreground',
                )}
              >
                VS
              </span>
            )}
          </div>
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
          <RematchButton onClick={handleRematch} />
        ) : (
          <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
            {hint ?? clickHint}
          </p>
        )}
      </div>
    </div>
  )
}
