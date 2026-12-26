import type { ComponentProps } from 'react'

import { BounceNumber, CHARGE_COLORS } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import { BoardTab } from './BoardTab'
import type {
  VersusBoardVariant,
  VersusLabels,
  VersusPhase,
  VersusSideProps,
} from './buddy-versus.types'
import { toClickLabel } from './buddy-versus.utils'
import { MeterRow } from './MeterRow'
import { PointsPop } from './PointsPop'
import { VersusBadge } from './VersusBadge'
import { VersusHead } from './VersusHead'

type BoardClasses = {
  /** Its widest size. */
  root: string
  /** The room for the tab. */
  tabRoom: string
  card: string
  tile: string
  head: string
  number: string
  /** The name, where there is not always room for it. */
  name?: string
  badge: string
  tab: string
}

const BOARDS: Record<VersusBoardVariant, BoardClasses> = {
  scorebug: {
    root: 'max-w-xs',
    tabRoom: 'pt-8',
    card: 'rounded-3xl',
    tile: 'rounded-2xl px-2.5 py-2',
    head: 'size-11',
    number: 'text-2xl',
    badge: 'w-12 rounded-2xl',
    tab: 'top-0 left-5',
  },
  scoreboard: {
    root: 'max-w-2xl',
    tabRoom: 'pb-8',
    card: 'rounded-3xl',
    tile: 'rounded-2xl px-2.5 py-2 @md:px-4',
    head: 'size-10 @md:size-14',
    number: 'text-2xl @md:text-4xl',
    name: '@max-md:hidden',
    badge: 'w-10 rounded-2xl @md:w-14',
    tab: 'inset-x-0 bottom-0 flex justify-center',
  },
  scorecard: {
    root: 'max-w-md',
    tabRoom: 'pt-8',
    card: 'rounded-[2rem]',
    tile: 'rounded-3xl p-3 @md:p-4',
    head: 'size-14 @md:size-20',
    number: 'text-5xl @md:text-7xl',
    badge: 'w-11 rounded-3xl @md:w-14',
    tab: 'inset-x-0 top-0 flex justify-center',
  },
}

type VersusBoardProps = ComponentProps<'div'> & {
  variant: VersusBoardVariant
  sides: readonly [VersusSideProps, VersusSideProps]
  labels: VersusLabels
  /** The points of the last change are showing. */
  reacting: boolean
  /** Seconds left, or null without a clock. */
  seconds: number | null
  phase: VersusPhase
  /** Number of the round, or null when there is only one. */
  round: number | null
  /** Shows the tab. */
  clock: boolean
  /** Shows "VS". */
  badge: boolean
  onContinue: () => void
}

/**
 * The match as a scoreboard on one soft card: `scorebug` stacks the two players for a corner of
 * the screen, `scoreboard` is one wide line, `scorecard` makes the two numbers the main thing.
 * The clock sits in a tab tucked behind the card.
 */
export function VersusBoard({
  variant,
  sides,
  labels,
  reacting,
  seconds,
  phase,
  round,
  clock,
  badge,
  onContinue,
  className,
  children,
  ...props
}: VersusBoardProps) {
  const classes = BOARDS[variant]
  const stacked = variant === 'scorebug'
  const [left, right] = sides.map((side) => (
    <BoardTile
      key={side.side}
      {...side}
      classes={classes}
      // the numbers stand at the middle, where the button floats when there is no badge
      clearsMiddle={variant === 'scoreboard' && !badge}
      tower={variant === 'scorecard'}
      // one above the other, both read from the left
      mirrored={side.side === 1 && !stacked}
      labels={labels}
      reacting={reacting}
    />
  ))
  const middle = (
    <VersusBadge
      shown={badge}
      phase={phase}
      onContinue={onContinue}
      className={cn('bg-muted', classes.badge)}
    />
  )

  return (
    <div
      {...props}
      className={cn(
        '@container relative w-full',
        classes.root,
        clock && classes.tabRoom,
        className,
      )}
    >
      {clock ? (
        <BoardTab
          seconds={seconds}
          phase={phase}
          round={round}
          edge={variant === 'scoreboard' ? 'bottom' : 'top'}
          reduced={sides[0].reduced}
          className={classes.tab}
        />
      ) : null}
      <div
        className={cn(
          'relative z-10 flex gap-1.5 bg-card p-1.5 shadow-sm ring-1 ring-foreground/8',
          classes.card,
        )}
      >
        {stacked ? (
          <>
            {middle}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              {left}
              {right}
            </div>
          </>
        ) : (
          <>
            {left}
            {middle}
            {right}
          </>
        )}
      </div>
      {children}
    </div>
  )
}

type BoardTileProps = VersusSideProps & {
  classes: BoardClasses
  /** Keeps room at the edge next to the other player. */
  clearsMiddle: boolean
  /** Head, number and name one above the other, instead of in a line. */
  tower: boolean
  mirrored: boolean
  labels: VersusLabels
  reacting: boolean
}

/** One player's field of the board, tinted in its colour: head, name, level and a slim meter. */
function BoardTile({
  player,
  side,
  level,
  meter,
  points,
  expression,
  outcome,
  rounds,
  change,
  interactive,
  disabled,
  reduced,
  onSelect,
  classes,
  clearsMiddle,
  tower,
  mirrored,
  labels,
  reacting,
}: BoardTileProps) {
  const faded = cn('transition-opacity duration-300', outcome === 'lost' && 'opacity-50')
  const showsPoints = reacting && change.points[side] !== null

  const name = (
    <div
      className={cn(
        'relative min-w-0 text-sm leading-5',
        tower ? 'w-full text-center' : 'flex-1',
        mirrored && !tower && 'text-right',
        faded,
        classes.name,
      )}
    >
      {labels === 'all' ? (
        <>
          <span
            className={cn(
              'block truncate text-muted-foreground transition-opacity duration-200',
              showsPoints && 'opacity-0',
            )}
          >
            {player.name}
          </span>
          {/* takes the place of the name, never of the number */}
          <PointsPop
            change={change}
            side={side}
            align={mirrored ? 'right' : 'left'}
            reduced={reduced}
            className="px-1.5 text-xs leading-5"
          />
        </>
      ) : null}
    </div>
  )
  const number =
    labels === 'none' ? null : (
      <BounceNumber
        value={level}
        format={String}
        className={cn('shrink-0 leading-none font-semibold', classes.number, faded)}
      />
    )

  return (
    <div data-slot="versus-tile" data-outcome={outcome} className="relative min-w-0 flex-1 basis-0">
      <div
        className={cn(
          'flex h-full flex-col justify-center gap-2 transition-[scale] duration-150 ease-out has-[+button:active]:scale-[0.97] motion-reduce:transition-none',
          classes.tile,
          clearsMiddle && (mirrored ? 'pl-5 @md:pl-6' : 'pr-5 @md:pr-6'),
        )}
        style={{
          background: `color-mix(in oklab, ${CHARGE_COLORS[player.color]} 14%, var(--card))`,
        }}
      >
        <div
          className={cn(
            'flex items-center justify-between gap-2',
            tower ? 'flex-col' : mirrored && 'flex-row-reverse',
          )}
        >
          <VersusHead
            player={player}
            side={side}
            expression={expression}
            outcome={outcome}
            change={change}
            reduced={reduced}
            className={cn('shrink-0', classes.head)}
          />
          {tower ? number : name}
          {tower ? name : number}
        </div>
        <MeterRow
          player={player}
          level={level}
          meter={meter}
          rounds={rounds}
          mirrored={mirrored}
          batteryClassName="h-1.5"
          liquidClassName="max-h-3"
          className={faded}
        />
      </div>
      {interactive ? (
        <button
          type="button"
          aria-label={toClickLabel(player.name, points)}
          disabled={disabled}
          onClick={onSelect}
          className="absolute inset-0 z-10 cursor-pointer touch-manipulation rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
        />
      ) : null}
    </div>
  )
}
