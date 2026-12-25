import { BounceNumber } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import type { VersusLabels, VersusSideProps, VersusVariant } from './buddy-versus.types'
import { toClickLabel } from './buddy-versus.utils'
import { PointsPop } from './PointsPop'
import { VersusHead } from './VersusHead'
import { VersusLiquid } from './VersusLiquid'
import { VersusMeter } from './VersusMeter'

type StripSize = Exclude<VersusVariant, 'card'>

type StripClasses = {
  root: string
  head: string
  text: string
  battery: string
  /** Only a tallest height: on a narrow one the pill gets slimmer, so its ends stay round. */
  liquid: string
}

const SIZES: Record<StripSize, StripClasses> = {
  single: {
    root: 'gap-3 p-3 @md:p-4',
    head: 'size-20 @md:size-28',
    text: 'text-base @md:text-lg',
    battery: 'h-5',
    liquid: 'max-h-14',
  },
  compact: {
    root: 'h-20 gap-2 rounded-3xl bg-background px-3 ring-1 ring-foreground/10 @md:gap-3 @md:px-4',
    head: 'size-12 @md:size-16',
    text: 'text-sm @md:text-base',
    battery: 'h-3',
    liquid: 'max-h-7',
  },
  bar: {
    root: 'h-14 gap-2',
    head: 'size-11',
    text: 'text-sm',
    battery: 'h-2',
    liquid: 'max-h-5',
  },
}

type VersusStripProps = VersusSideProps & {
  size: StripSize
  labels: VersusLabels
  /** One above the other: both read from the left, and there is always room for the name. */
  stacked: boolean
  /** The points of the last change are showing. */
  reacting: boolean
}

/**
 * One player without a card of its own: the head, and name, level and a slim meter next to it.
 * On a shared card with room for it, the head stands above them.
 */
export function VersusStrip({
  player,
  side,
  level,
  meter,
  points,
  expression,
  outcome,
  change,
  interactive,
  disabled,
  reduced,
  onSelect,
  size,
  labels,
  stacked,
  reacting,
}: VersusStripProps) {
  const classes = SIZES[size]
  const headOnTop = size === 'single' && !stacked
  // beside a head, half a phone is too narrow for a name
  const nameNeedsRoom = !stacked && !headOnTop
  // side by side, the right player faces the left one
  const mirrored = side === 1 && !stacked
  const row = mirrored && 'flex-row-reverse'
  const meterProps = { name: player.name, color: player.color, level, mirrored }
  const showsPoints = reacting && change.points[side] !== null

  return (
    <div
      data-slot="versus-strip"
      data-outcome={outcome}
      className="relative min-w-0 flex-1 basis-0"
    >
      <div
        className={cn(
          'flex items-center transition-[scale] duration-150 ease-out has-[+button:active]:scale-[0.97] motion-reduce:transition-none',
          classes.root,
          headOnTop ? 'flex-col' : row,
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
        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col gap-1.5 transition-opacity duration-300',
            headOnTop && 'w-full',
            outcome === 'lost' && 'opacity-50',
          )}
        >
          {labels === 'none' ? null : (
            <div
              className={cn(
                'relative flex items-baseline justify-between gap-2 leading-5',
                classes.text,
                row,
              )}
            >
              <span
                className={cn(
                  'min-w-0 truncate text-muted-foreground transition-opacity duration-200',
                  nameNeedsRoom && '@max-xs:hidden',
                  showsPoints && 'opacity-0',
                )}
              >
                {labels === 'all' ? player.name : null}
              </span>
              <BounceNumber
                value={level}
                format={(shown) => `${shown}%`}
                className="shrink-0 font-semibold"
              />
              {/* takes the place of the name, never of the number */}
              <PointsPop
                change={change}
                side={side}
                align={mirrored ? 'right' : 'left'}
                reduced={reduced}
                className={cn('px-1.5 text-xs leading-5', nameNeedsRoom && '@max-xs:hidden')}
              />
            </div>
          )}
          {meter === 'liquid' ? (
            <VersusLiquid {...meterProps} className={cn('aspect-[3.2]', classes.liquid)} />
          ) : (
            <VersusMeter {...meterProps} className={classes.battery} />
          )}
        </div>
      </div>
      {interactive ? (
        <button
          type="button"
          aria-label={toClickLabel(player.name, points)}
          disabled={disabled}
          onClick={onSelect}
          className="absolute inset-0 z-10 cursor-pointer touch-manipulation rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
        />
      ) : null}
    </div>
  )
}
