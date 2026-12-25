import { CHARGE_COLORS, type ChargeColor } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import { VersusGlow } from './VersusGlow'

type VersusMeterProps = {
  name: string
  color: ChargeColor
  level: number
  /** Drains towards the right instead of the left: always towards its own buddy. */
  mirrored: boolean
  className?: string
}

const MOTION =
  'transition-transform duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none'

/** The battery of the charge card as a slim line, with the same light around it. */
export function VersusMeter({ name, color, level, mirrored, className }: VersusMeterProps) {
  return (
    <div
      role="meter"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={level}
      aria-valuetext={`${level}%`}
      className={cn('relative w-full', className)}
    >
      <VersusGlow color={color} level={level} from={mirrored ? 'right' : 'left'} />
      <div className="absolute inset-0 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_18%,var(--background))]">
        <div
          className={cn('size-full rounded-full', MOTION)}
          style={{
            background: CHARGE_COLORS[color],
            transform: `translateX(${(mirrored ? 1 : -1) * (100 - level)}%)`,
          }}
        />
      </div>
    </div>
  )
}
