import { Zap } from 'lucide-react'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import './charge-card.css'
import { ChargeBar } from './ChargeBar'
import { cardVariants } from './charge-card.variants'
import { CHARGE_COLORS, INSTANT } from './charge-card.constants'
import { CHARGE_EASES, toCssEase, toEaseFunction } from './charge-card.eases'
import type { ChargeCardProps } from './charge-card.types'
import { clampLevel, toSummary } from './charge-card.utils'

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
  riseEase = 'power4.out',
  fallEase = 'power4.out',
  className,
  style,
  ...props
}: ChargeCardProps) {
  const reduced = useReducedMotion() === true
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

  // the number counts along with the bar, on the same ease; an overshoot never shows past 0 or 100
  const [shown, setShown] = useState(target)
  const latest = useRef(target)
  useEffect(() => {
    const controls = animate(latest.current, target, {
      ...(reduced ? INSTANT : { duration, ease: toEaseFunction(ease) }),
      onUpdate: (value) => {
        latest.current = value
        setShown(clampLevel(Math.round(value)))
      },
    })
    return () => controls.stop()
  }, [target, reduced, duration, ease])

  const status =
    statusText ?? (full ? 'Charged' : charging ? 'Charging…' : 'On battery')
  const lit = charging && !full
  const summary = toSummary(shown, lit ? minutesLeft : undefined)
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
