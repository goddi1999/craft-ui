import { Zap } from 'lucide-react'
import { useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import './charge-card.css'
import { BounceNumber } from './BounceNumber'
import { ChargeBar } from './ChargeBar'
import { cardVariants } from './charge-card.variants'
import { CHARGE_COLORS } from './charge-card.constants'
import { CHARGE_EASES, toCssEase } from './charge-card.eases'
import type { ChargeCardProps } from './charge-card.types'
import { clampLevel } from './charge-card.utils'

/**
 * A battery widget where the charge is a block of light. The bar follows the level, spills its
 * glow over the dark card, and breathes for as long as it is charging.
 */
export function ChargeCard({
  level,
  charging = true,
  status: statusText,
  minutesLeft,
  color = 'white',
  orientation = 'horizontal',
  scale = 'percent',
  bar,
  riseEase = 'power4.out',
  fallEase = 'power4.out',
  className,
  style,
  ...props
}: ChargeCardProps) {
  const target = clampLevel(level)
  const full = target === 100

  // filling up and draining each have their own ease; the last change decides which plays
  const [previous, setPrevious] = useState(target)
  const [rising, setRising] = useState(true)
  if (target !== previous) {
    setPrevious(target)
    setRising(target > previous)
  }
  const ease = rising ? riseEase : fallEase
  const duration = CHARGE_EASES[ease]

  const status =
    statusText ?? (full ? 'Charged' : charging ? 'Charging…' : 'On battery')
  const lit = charging && !full
  const timeLeft = lit && minutesLeft !== undefined ? `${minutesLeft} min left` : ''
  // counts along with the bar, on the same ease; an overshoot never shows past 0 or 100
  const percent = (
    <BounceNumber value={target} ease={ease} format={(shown) => `${clampLevel(shown)}%`} />
  )
  const vars = {
    '--charge-light': CHARGE_COLORS[color],
    '--charge-ease': toCssEase(ease),
    '--charge-duration': `${duration}s`,
    ...style,
  } as CSSProperties

  return (
    <div
      {...props}
      data-slot="charge-card"
      data-orientation={orientation}
      data-scale={scale}
      data-charging={lit || undefined}
      className={cn(cardVariants({ orientation }), className)}
      style={vars}
    >
      <div className="text-[1.6rem] leading-snug font-medium tracking-tight">
        <p className="flex items-center gap-1.5 text-muted-foreground/70">
          <Zap
            aria-hidden
            className={cn(
              'size-6 fill-current transition-opacity duration-300',
              !charging && 'opacity-40',
            )}
          />
          {status}
        </p>
        {orientation === 'vertical' ? (
          // too narrow for one line; the second keeps its place, so the bar never changes height
          <>
            <p className="tabular-nums">{percent}</p>
            <p className="min-h-[1lh] tabular-nums">{timeLeft}</p>
          </>
        ) : (
          <p className="tabular-nums">
            {percent}
            {timeLeft && ` • ${timeLeft}`}
          </p>
        )}
      </div>

      {/* a new axis is a new bar: it must not morph from one into the other */}
      {bar ?? (
        <ChargeBar
          key={orientation}
          level={target}
          status={status}
          charging={charging}
          orientation={orientation}
          scale={scale}
        />
      )}
    </div>
  )
}
