import { CHARGE_COLORS, type ChargeColor } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

type VersusGlowProps = {
  color: ChargeColor
  level: number
  /** The edge the light grows from: the one the level is measured from. */
  from: 'left' | 'right' | 'bottom'
  /** How far it spills, and how long it takes. */
  className?: string
}

const ORIGINS = { left: 'origin-left', right: 'origin-right', bottom: 'origin-bottom' } as const

/** The light a meter throws on the dark around it. */
export function VersusGlow({ color, level, from, className }: VersusGlowProps) {
  const axis = from === 'bottom' ? 'scaleY' : 'scaleX'
  return (
    <div
      aria-hidden
      className={cn(
        'absolute -inset-0.5 rounded-full opacity-50 blur-[6px]',
        'transition-transform duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        ORIGINS[from],
        className,
      )}
      style={{ background: CHARGE_COLORS[color], transform: `${axis}(${level / 100})` }}
    />
  )
}
