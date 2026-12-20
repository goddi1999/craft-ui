import { RATINGS, toRating, type LevelScale } from '@/lib/rating-scale'
import { cn } from '@/lib/utils'

import { MARKS } from './charge-card.constants'
import type { ChargeOrientation } from './charge-card.types'
import { toFill } from './charge-card.utils'

// the card sets the ease and its duration: one for filling up, one for draining
const FILL_MOTION =
  'duration-(--charge-duration) ease-(--charge-ease) motion-reduce:transition-opacity'

type ChargeBarProps = {
  level: number
  status: string
  charging: boolean
  orientation: ChargeOrientation
  scale: LevelScale
}

/** The block of light with its scale: above it when it lies down, beside it when it stands. */
export function ChargeBar({ level, status, charging, orientation, scale }: ChargeBarProps) {
  const upright = orientation === 'vertical'
  const rated = scale === 'rating'
  const { clipPath, transform } = toFill(level, orientation)
  const glow = cn(
    'absolute rounded-3xl bg-(--charge-light) transition-transform',
    upright ? 'origin-bottom' : 'origin-left',
    FILL_MOTION,
  )
  const current = toRating(level / 100)
  const valueText = rated
    ? `${level}%, ${current.label}, ${status}`
    : `${level}%, ${status}`

  return (
    <div className={cn('flex gap-3', upright ? 'min-h-0 flex-1' : 'flex-col')}>
      {rated ? (
        // a band is a range, so its name sits in the middle of it; the band the level is in lights up
        <div
          aria-hidden
          className={cn(
            'grid font-mono text-sm',
            upright
              ? 'w-[5ch] grid-rows-4 items-center text-right leading-none'
              : 'grid-cols-4 text-center',
          )}
        >
          {(upright ? [...RATINGS].reverse() : RATINGS).map((rating) => (
            <span
              key={rating.id}
              data-current={rating.id === current.id || undefined}
              className={cn(
                'text-muted-foreground/45 transition-[color,text-shadow] duration-300 ease-out',
                'data-current:text-(--charge-light) data-current:[text-shadow:0_0_12px_var(--charge-light)]',
              )}
            >
              {rating.label}
            </span>
          ))}
        </div>
      ) : (
        <div
          aria-hidden
          className={cn(
            'flex justify-between font-mono text-base text-muted-foreground/80',
            // a battery fills from the bottom, so its scale starts there
            upright && 'w-[3ch] flex-col-reverse text-right leading-none',
          )}
        >
          {MARKS.map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </div>
      )}

      <div
        role="meter"
        aria-label="Battery level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
        aria-valuetext={valueText}
        className={cn('relative', upright ? 'flex-1' : 'h-22')}
      >
        <div className="absolute inset-0 rounded-2xl bg-foreground/10" />
        <div
          data-part="glow"
          className="absolute inset-0 -z-10"
          style={{ opacity: charging ? 1 : 0 }}
        >
          <div
            className={cn(
              glow,
              'opacity-40 blur-3xl',
              upright ? '-inset-x-1 -inset-y-2' : '-inset-x-2 -inset-y-1',
            )}
            style={{ transform }}
          />
          <div className={cn(glow, '-inset-1 opacity-80 blur-md')} style={{ transform }} />
        </div>
        <div
          data-part="fill"
          className={cn(
            'absolute inset-0 bg-(--charge-light) transition-[clip-path,opacity]',
            FILL_MOTION,
          )}
          style={{ clipPath, opacity: charging ? 1 : 0.55 }}
        >
          <span
            className={cn(
              'absolute rounded-full bg-background/10',
              upright
                ? 'top-1/2 left-[30%] h-0.5 w-2/5 -translate-y-1/2'
                : 'top-[30%] left-1/2 h-2/5 w-0.5 -translate-x-1/2',
            )}
          />
        </div>
      </div>
    </div>
  )
}
