import { cn } from '@/lib/utils'

import { MARKS } from './charge-card.constants'
import type { ChargeOrientation } from './charge-card.types'
import { toFill } from './charge-card.utils'

const FILL_MOTION =
  'duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity'

type ChargeBarProps = {
  level: number
  status: string
  charging: boolean
  orientation: ChargeOrientation
}

/** The block of light with its scale: above it when it lies down, beside it when it stands. */
export function ChargeBar({ level, status, charging, orientation }: ChargeBarProps) {
  const upright = orientation === 'vertical'
  const { clipPath, transform } = toFill(level, orientation)
  const glow = cn(
    'absolute rounded-3xl bg-(--charge-light) transition-transform',
    upright ? 'origin-bottom' : 'origin-left',
    FILL_MOTION,
  )

  return (
    <div className={cn('flex gap-3', upright ? 'min-h-0 flex-1' : 'flex-col')}>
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

      <div
        role="meter"
        aria-label="Battery level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
        aria-valuetext={`${level}%, ${status}`}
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
