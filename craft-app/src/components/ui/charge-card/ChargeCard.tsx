import { Zap } from 'lucide-react'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import './charge-card.css'
import { CHARGE_COLORS, COUNT, INSTANT, MARKS, MIN_FILL } from './charge-card.constants'
import type { ChargeCardProps } from './charge-card.types'
import { clampLevel, toSummary } from './charge-card.utils'

const FILL_MOTION =
  'duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity'

/**
 * A battery widget where the charge is a block of light. The bar follows the level, spills its
 * glow over the dark card, and breathes for as long as it is charging.
 */
export function ChargeCard({
  level,
  charging = true,
  minutesLeft,
  color = 'white',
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

  const fill = target === 0 ? 0 : Math.max(target, MIN_FILL)
  const status = full ? 'Charged' : charging ? 'Charging…' : 'On battery'
  const lit = charging && !full
  const vars = {
    '--charge-light': CHARGE_COLORS[color],
    ...style,
  } as CSSProperties

  return (
    <div
      {...props}
      data-slot="charge-card"
      data-charging={lit || undefined}
      className={cn(
        // always dark, in either theme: the light needs something to shine on
        'dark relative isolate flex aspect-square w-80 max-w-full flex-col justify-between overflow-hidden rounded-[3.25rem] bg-card p-9 text-foreground ring-1 ring-foreground/8 ring-inset',
        'supports-[corner-shape:squircle]:rounded-[5rem] supports-[corner-shape:squircle]:[corner-shape:squircle]',
        className,
      )}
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
        <p className="tabular-nums">{toSummary(shown, lit ? minutesLeft : undefined)}</p>
      </div>

      <div>
        <div
          aria-hidden
          className="mb-3 flex justify-between font-mono text-base text-muted-foreground/80"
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
          aria-valuenow={target}
          aria-valuetext={`${target}%, ${status}`}
          className="relative h-22"
        >
          <div className="absolute inset-0 rounded-2xl bg-foreground/10" />
          <div
            data-part="glow"
            className="absolute inset-0 -z-10"
            style={{ opacity: charging ? 1 : 0 }}
          >
            <div
              className={cn(
                'absolute -inset-x-2 -inset-y-1 origin-left rounded-3xl bg-(--charge-light) opacity-40 blur-3xl transition-transform',
                FILL_MOTION,
              )}
              style={{ transform: `scaleX(${fill / 100})` }}
            />
            <div
              className={cn(
                'absolute -inset-1 origin-left rounded-3xl bg-(--charge-light) opacity-80 blur-md transition-transform',
                FILL_MOTION,
              )}
              style={{ transform: `scaleX(${fill / 100})` }}
            />
          </div>
          <div
            data-part="fill"
            className={cn(
              'absolute inset-0 bg-(--charge-light) transition-[clip-path,opacity]',
              FILL_MOTION,
            )}
            style={{
              clipPath: `inset(0 ${100 - fill}% 0 0 round 1rem)`,
              opacity: charging ? 1 : 0.55,
            }}
          >
            <span className="absolute top-[30%] left-1/2 h-2/5 w-0.5 -translate-x-1/2 rounded-full bg-background/10" />
          </div>
        </div>
      </div>
    </div>
  )
}
