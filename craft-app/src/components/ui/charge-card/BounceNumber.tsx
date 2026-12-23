import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { BOUNCE_KICKS, BOUNCE_LIFT, BOUNCE_STRETCH, INSTANT } from './charge-card.constants'
import { CHARGE_EASES, toEaseFunction, type ChargeEase } from './charge-card.eases'
import { toKickStrength } from './charge-card.utils'

type BounceNumberProps = {
  value: number
  /** How the whole number on its way to `value` is written. */
  format?: (shown: number) => string
  ease?: ChargeEase
  className?: string
}

/**
 * A number that counts to its new value and shows which way it went: more throws it up and
 * stretches it, less knocks it down and flattens it, and then it bounces back to its line.
 */
export function BounceNumber({
  value,
  format = String,
  ease = 'power4.out',
  className,
}: BounceNumberProps) {
  const reduced = useReducedMotion() === true
  const [shown, setShown] = useState(value)
  const latest = useRef(value)
  const previous = useRef(value)

  const lift = useMotionValue(0)
  const stretch = useMotionValue(1)
  // as wide as it is flat, so it keeps its volume
  const transform = useTransform(
    () => `translateY(${lift.get()}em) scale(${1 / stretch.get()}, ${stretch.get()})`,
  )

  useEffect(() => {
    const controls = animate(latest.current, value, {
      ...(reduced ? INSTANT : { duration: CHARGE_EASES[ease], ease: toEaseFunction(ease) }),
      onUpdate: (next) => {
        latest.current = next
        setShown(Math.round(next))
      },
    })
    return () => controls.stop()
  }, [value, reduced, ease])

  const bounce = useEffectEvent(() => {
    const change = value - previous.current
    previous.current = value
    if (change === 0 || reduced) return
    const kick = change > 0 ? BOUNCE_KICKS.up : BOUNCE_KICKS.down
    const strength = toKickStrength(change)
    animate(lift, 0, { ...BOUNCE_LIFT, velocity: kick.lift * strength })
    animate(stretch, 1, { ...BOUNCE_STRETCH, velocity: kick.stretch * strength })
  })
  useEffect(() => bounce(), [value])

  return (
    <motion.span
      data-slot="bounce-number"
      className={cn('inline-block origin-bottom-left whitespace-pre tabular-nums', className)}
      style={{ transform: reduced ? 'none' : transform }}
    >
      {format(shown)}
    </motion.span>
  )
}
