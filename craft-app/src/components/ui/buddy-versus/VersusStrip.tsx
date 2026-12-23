import { BounceNumber } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import type { VersusLabels, VersusSideProps } from './buddy-versus.types'
import { toClickLabel } from './buddy-versus.utils'
import { PointsPop } from './PointsPop'
import { VersusHead } from './VersusHead'
import { VersusMeter } from './VersusMeter'

type VersusStripProps = VersusSideProps & {
  size: 'compact' | 'bar'
  labels: VersusLabels
  /** One above the other: both read from the left, and there is always room for the name. */
  stacked: boolean
  /** The points of the last change are showing. */
  reacting: boolean
}

/** One player in a single line: the head, and next to it name, level and a slim battery. */
export function VersusStrip({
  player,
  side,
  level,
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
  const compact = size === 'compact'
  // side by side, the right player faces the left one
  const mirrored = side === 1 && !stacked
  const row = mirrored && 'flex-row-reverse'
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
          compact
            ? 'h-20 gap-2 rounded-3xl bg-background px-3 ring-1 ring-foreground/10 @md:gap-3 @md:px-4'
            : 'h-14 gap-2',
          row,
        )}
      >
        <VersusHead
          player={player}
          side={side}
          expression={expression}
          outcome={outcome}
          change={change}
          reduced={reduced}
          className={cn('shrink-0', compact ? 'size-12 @md:size-16' : 'size-11')}
        />
        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col gap-1.5 transition-opacity duration-300',
            outcome === 'lost' && 'opacity-50',
          )}
        >
          {labels === 'none' ? null : (
            <div
              className={cn(
                'relative flex items-baseline justify-between gap-2 leading-5',
                compact ? 'text-sm @md:text-base' : 'text-sm',
                row,
              )}
            >
              <span
                className={cn(
                  'min-w-0 truncate text-muted-foreground transition-opacity duration-200',
                  !stacked && '@max-2xs:hidden',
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
                className={cn('px-1.5 text-xs leading-5', !stacked && '@max-2xs:hidden')}
              />
            </div>
          )}
          <VersusMeter
            name={player.name}
            color={player.color}
            level={level}
            mirrored={mirrored}
            className={compact ? 'h-3' : 'h-2'}
          />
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
