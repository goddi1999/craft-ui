import { CHARGE_COLORS, type ChargeColor } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import type { VersusRounds } from './buddy-versus.types'

type RoundPipsProps = {
  rounds: VersusRounds
  name: string
  color: ChargeColor
  /** Fills from the right, for the right player. */
  mirrored: boolean
  className?: string
}

/** One dot for every round a player needs, filled in its colour once that round is won. */
export function RoundPips({ rounds, name, color, mirrored, className }: RoundPipsProps) {
  return (
    <div
      role="img"
      data-slot="versus-rounds"
      aria-label={`${name}: ${rounds.won} of ${rounds.needed} rounds won`}
      className={cn('flex shrink-0 gap-1', mirrored && 'flex-row-reverse', className)}
    >
      {Array.from({ length: rounds.needed }, (_, index) => {
        const won = index < rounds.won
        return (
          <span
            key={index}
            data-won={won}
            className="size-2 scale-75 rounded-full bg-foreground/20 transition-[background-color,scale] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] data-[won=true]:scale-100 motion-reduce:transition-none"
            style={{ backgroundColor: won ? CHARGE_COLORS[color] : undefined }}
          />
        )
      })}
    </div>
  )
}
