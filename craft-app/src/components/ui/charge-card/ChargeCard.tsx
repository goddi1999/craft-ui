import { Zap } from 'lucide-react'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import './charge-card.css'
import { ChargeBar } from './ChargeBar'
import { cardVariants } from './charge-card.variants'
import { CHARGE_COLORS, COUNT, INSTANT } from './charge-card.constants'
import type { ChargeCardProps } from './charge-card.types'
import { clampLevel, toSummary } from './charge-card.utils'

/**
 * A battery widget where the charge is a block of light. The bar follows the level, spills its
 * glow over the dark card, and breathes for as long as it is charging.
 */
export function ChargeCard({
  level,
  charging = true,
  minutesLeft,
  color = 'white',
  orientation = 'horizontal',
  scale = 'percent',
  className,
  style,
  ...props
}: ChargeCardProps) {
  const reduced = useReducedMotion() === true
  const target = clampLevel(level)
  const full = target === 100

  // the number counts along with the bar
  const [shown, setShown] = useState(target)
  const latest = useRef(target)
  useEffect(() => {
    const controls = animate(latest.current, target, {
      ...(reduced ? INSTANT : COUNT),
      onUpdate: (value) => {
        latest.current = value
        setShown(Math.round(value))
      },
    })
    return () => controls.stop()
  }, [target, reduced])

  const status = full ? 'Charged' : charging ? 'Charging…' : 'On battery'
  const lit = charging && !full
  const summary = toSummary(shown, lit ? minutesLeft : undefined)
  const vars = {
    '--charge-light': CHARGE_COLORS[color],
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
            <p className="tabular-nums">{summary[0]}</p>
            <p className="min-h-[1lh] tabular-nums">{summary[1]}</p>
          </>
        ) : (
          <p className="tabular-nums">{summary.join(' • ')}</p>
        )}
      </div>

      {/* a new axis is a new bar: it must not morph from one into the other */}
      <ChargeBar
        key={orientation}
        level={target}
        status={status}
        charging={charging}
        orientation={orientation}
        scale={scale}
      />
    </div>
  )
}
