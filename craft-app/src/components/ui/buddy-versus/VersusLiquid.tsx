import type { ChargeColor } from '@/components/ui/charge-card'
import { LiquidFill } from '@/components/ui/liquid-fill'
import { cn } from '@/lib/utils'

import { LIQUID_SECONDS } from './buddy-versus.constants'
import { VersusGlow } from './VersusGlow'

type VersusLiquidProps = {
  name: string
  color: ChargeColor
  level: number
  /** Drains towards the right instead of the left: always towards its own buddy. */
  mirrored?: boolean
  /** A standing glass that fills from the bottom, instead of a lying pill. */
  upright?: boolean
  /** How far the light spills. */
  glowClassName?: string
  /** The size. A pill has to stay at least 3.2 times as wide as it is high, or its ends are cut off. */
  className?: string
}

/** The level as liquid in a glass. The number is written next to it, so it stays out of the glass. */
export function VersusLiquid({
  name,
  color,
  level,
  mirrored = false,
  upright = false,
  glowClassName,
  className,
}: VersusLiquidProps) {
  return (
    <div className={cn('relative w-full', className)}>
      <VersusGlow
        color={color}
        level={level}
        from={upright ? 'bottom' : mirrored ? 'right' : 'left'}
        className={cn('duration-1000', upright && 'rounded-3xl', glowClassName)}
      />
      <LiquidFill
        value={level}
        label={name}
        color={color}
        shape={upright ? 'circle' : 'pill'}
        seconds={LIQUID_SECONDS}
        showValue={false}
        className={cn(
          'absolute inset-0 aspect-auto size-full max-w-none',
          upright && 'rounded-3xl after:rounded-3xl',
          mirrored && '-scale-x-100',
        )}
      />
    </div>
  )
}
