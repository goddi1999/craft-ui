import { useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Minus, Plus } from 'lucide-react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_ACCENT,
  DEFAULT_PRESETS,
  HOUR,
  OPEN_HEIGHT,
  SETTLE,
  UNIT_HEIGHT,
} from './duration-field.constants'
import type { DurationFieldProps, DurationUnit } from './duration-field.types'
import { toSpoken, unitWidth } from './duration-field.utils'
import { DurationPresets } from './DurationPresets'
import { DurationRing } from './DurationRing'
import { DurationUnitInput } from './DurationUnitInput'
import { useDuration } from './use-duration'

type StepButtonProps = { direction: 1 | -1; disabled: boolean; onStep: () => void }

function StepButton({ direction, disabled, onStep }: StepButtonProps) {
  const Icon = direction > 0 ? Plus : Minus
  return (
    <button
      type="button"
      aria-label={direction > 0 ? 'Longer' : 'Shorter'}
      // stays focusable at the ends, so the keyboard is not thrown out of the field
      aria-disabled={disabled}
      onClick={() => !disabled && onStep()}
      className="grid size-11 shrink-0 touch-manipulation place-items-center rounded-full bg-background transition-[background-color,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-(--duration-accent) active:scale-[0.95] aria-disabled:text-foreground/35 dark:bg-foreground/8 [@media(hover:hover)]:hover:not-aria-disabled:bg-foreground/8 dark:[@media(hover:hover)]:hover:not-aria-disabled:bg-foreground/15"
    >
      <Icon className="size-4.5" strokeWidth={2} aria-hidden="true" />
    </button>
  )
}

/** A duration in hours and minutes: press to type, pull a unit to roll it, or pick a time below. */
export function DurationField({
  label = 'Duration',
  value,
  defaultValue = 90,
  onValueChange,
  step = 5,
  maxHours = 9,
  presets = DEFAULT_PRESETS,
  accent = DEFAULT_ACCENT,
  disabled = false,
  name,
  className,
  style,
  ...props
}: DurationFieldProps) {
  const reduced = useReducedMotion()
  const duration = useDuration({ value, defaultValue, onValueChange, step, maxHours })
  const [focused, setFocused] = useState<DurationUnit | null>(null)
  const [dragged, setDragged] = useState<DurationUnit | null>(null)
  const hoursRef = useRef<HTMLInputElement>(null)
  const minutesRef = useRef<HTMLInputElement>(null)

  const hourDigits = String(maxHours).length
  const active = dragged ?? focused
  const hoursWidth = unitWidth('hours', hourDigits)
  const highlight = {
    left: active === 'minutes' ? hoursWidth : 0,
    width: active === 'minutes' ? unitWidth('minutes', 2) : hoursWidth,
    height: dragged ? OPEN_HEIGHT : UNIT_HEIGHT,
  }

  const unitProps = (unit: DurationUnit) => ({
    unit,
    growing: duration.growing,
    disabled,
    spoken: toSpoken(duration.total),
    onFocusChange: (isFocused: boolean) => {
      duration.startEntry()
      setFocused((current) => (isFocused ? unit : current === unit ? null : current))
    },
    onDragChange: (isDragging: boolean) => {
      duration.startEntry()
      setDragged(isDragging ? unit : null)
    },
    onPick: (amount: number) => duration.setUnit(unit, amount),
    onStep: (direction: 1 | -1) => duration.stepBy(unit, direction),
    onClear: () => duration.clearUnit(unit),
  })

  return (
    <div
      role="group"
      aria-label={label}
      data-slot="duration-field"
      className={cn(
        'relative inline-flex flex-col items-center gap-3',
        disabled && 'opacity-50',
        className,
      )}
      style={{ '--duration-accent': accent, ...style } as CSSProperties}
      {...props}
    >
      <div className="flex h-14 items-center rounded-full bg-muted p-1.5">
        <StepButton
          direction={-1}
          disabled={disabled || duration.total === 0}
          onStep={() => duration.stepBy('minutes', -1)}
        />
        <span className="mx-3">
          <DurationRing total={duration.total} growing={duration.growing} />
        </span>
        <span className="relative mr-3 flex text-[22px] leading-none tracking-[-0.01em] tabular-nums">
          <AnimatePresence>
            {active && (
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, ...highlight }}
                animate={{ opacity: 1, ...highlight }}
                exit={{ opacity: 0 }}
                transition={reduced ? { duration: 0 } : { ...SETTLE, opacity: { duration: 0.15 } }}
                className="absolute top-1/2 -translate-y-1/2 rounded-xl bg-[color-mix(in_oklab,var(--duration-accent)_18%,var(--background))] dark:bg-[color-mix(in_oklab,var(--duration-accent)_38%,var(--background))]"
              />
            )}
          </AnimatePresence>
          <DurationUnitInput
            {...unitProps('hours')}
            inputRef={hoursRef}
            amount={duration.hours}
            most={maxHours}
            step={1}
            digits={hourDigits}
            onDigit={(digit) => {
              if (duration.typeDigit('hours', digit)) minutesRef.current?.focus()
            }}
            onLeave={(direction) => direction > 0 && minutesRef.current?.focus()}
          />
          <DurationUnitInput
            {...unitProps('minutes')}
            inputRef={minutesRef}
            amount={duration.minutes}
            most={HOUR - 1}
            step={step}
            digits={2}
            onDigit={(digit) => duration.typeDigit('minutes', digit)}
            onLeave={(direction) => direction < 0 && hoursRef.current?.focus()}
          />
        </span>
        <StepButton
          direction={1}
          disabled={disabled || duration.total === duration.max}
          onStep={() => duration.stepBy('minutes', 1)}
        />
      </div>
      {presets.length > 0 && (
        <DurationPresets
          presets={presets}
          total={duration.total}
          disabled={disabled}
          isHidden={dragged !== null}
          onPick={duration.setTotal}
        />
      )}
      {name && <input type="hidden" name={name} value={duration.total} disabled={disabled} />}
    </div>
  )
}
