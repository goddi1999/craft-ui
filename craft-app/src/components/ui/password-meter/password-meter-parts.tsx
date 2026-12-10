import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect } from 'react'

import { cn } from '@/lib/utils'

import {
  BAR_OVERSHOOT,
  BAR_SPRING,
  BAR_STAGGER_MS,
  WORD_RISE,
  WORD_SPRING,
} from './password-meter.constants'
import { clamp, springFor } from './password-meter.utils'

export function StrengthBar({
  filled,
  index,
  color,
  reduced,
}: {
  filled: boolean
  index: number
  color: string
  reduced: boolean
}) {
  const fill = useMotionValue(0)
  const width = useTransform(fill, (v) => `${clamp(v, 0, BAR_OVERSHOOT) * 100}%`)

  // each bar waits a beat after the one before, so they fill (and empty) left to right
  useEffect(() => {
    const timer = window.setTimeout(
      () => animate(fill, filled ? 1 : 0, springFor(BAR_SPRING, reduced)),
      index * BAR_STAGGER_MS,
    )
    return () => window.clearTimeout(timer)
  }, [filled, index, reduced, fill])

  // stopped only on unmount, so a quick re-type keeps the bar's speed instead of freezing it
  useEffect(() => () => fill.stop(), [fill])

  return (
    <span className="relative h-[5px] flex-1 overflow-hidden rounded-full bg-foreground/[0.14]">
      <motion.span
        className={cn('absolute inset-y-0 left-0 rounded-full', color)}
        style={{ width }}
      />
    </span>
  )
}

export function StrengthWord({
  id,
  score,
  word,
  color,
  reduced,
}: {
  id: string
  score: number
  word: string
  color: string
  reduced: boolean
}) {
  const rise = useMotionValue(0)
  const opacity = useTransform(rise, (v) => clamp(v, 0, 1))
  const y = useTransform(rise, (v) => (1 - clamp(v, 0, 1)) * WORD_RISE)

  // every new score rises in from below, even mid-rise
  useEffect(() => {
    rise.jump(0)
    const controls = animate(rise, 1, springFor(WORD_SPRING, reduced))
    return () => controls.stop()
  }, [score, reduced, rise])

  return (
    <motion.span
      id={id}
      aria-live="polite"
      className={cn('font-semibold', color)}
      style={{ opacity, y }}
    >
      {word}
    </motion.span>
  )
}

/** Read-only: a green-lit box and its rule. It ticks itself, so it is not a checkbox to press. */
export function RuleRow({ label, met }: { label: string; met: boolean }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        aria-hidden
        className={cn(
          'grid size-6 shrink-0 place-items-center rounded-md border transition-colors duration-150',
          met ? 'border-transparent bg-(--meter-accent)' : 'border-input',
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            'size-3.5 text-white transition-[scale,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
            met ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
          )}
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <span>{label}</span>
      <span className="sr-only">{met ? ', met' : ', not met yet'}</span>
    </li>
  )
}

/** How long the password is, out of the most it may be. Full colour once it is long enough. */
export function LengthBar({ length, min, max }: { length: number; min: number; max: number }) {
  const inRange = length >= min && length <= max
  const filled = clamp(length / max, 0, 1) * 100
  return (
    <div>
      <div className="mb-2.5 flex justify-between gap-3">
        <span>
          Length{' '}
          <span className="text-muted-foreground tabular-nums">
            ({min} – {max})
          </span>
        </span>
        <span aria-hidden className="tabular-nums">
          {length}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Password length"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamp(length, 0, max)}
        aria-valuetext={`${length} characters`}
        className="relative h-2 overflow-hidden rounded-full bg-foreground/[0.14]"
      >
        <span
          className={cn(
            'absolute inset-0 rounded-full transition-[translate,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
            inRange ? 'bg-(--meter-accent)' : 'bg-muted-foreground',
          )}
          style={{ translate: `${filled - 100}% 0` }}
        />
        {/* where it becomes long enough */}
        <span
          aria-hidden
          className="absolute inset-y-0 w-0.5 bg-background"
          style={{ left: `${(min / max) * 100}%` }}
        />
      </div>
    </div>
  )
}
