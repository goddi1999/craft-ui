import { useState, type KeyboardEvent } from 'react'
import { motion, useTransform } from 'motion/react'

import { cn } from '@/lib/utils'

import type { ClampedSliderProps } from './clamped-slider.types'
import { clamp, toKeyValue, toStep } from './clamped-slider.utils'
import { RollingValue } from './RollingValue'
import { usePillDrag } from './use-pill-drag'

/** A slider whose pill carries its own value and grows up to the end of the range. */
export function ClampedSlider({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 10,
  step = 1,
  unit,
  minPill = 96,
  disabled = false,
  name,
  className,
  ...props
}: ClampedSliderProps) {
  const range = { min, max, step }
  const [inner, setInner] = useState(defaultValue ?? min)
  const current = toStep(value ?? inner, range)
  const span = max - min || 1

  const commit = (next: number) => {
    if (next === current) return
    setInner(next)
    onValueChange?.(next)
  }

  const { track, edge, room, dragging, skipMotion, handlers } = usePillDrag({
    progress: (current - min) / span,
    minPill,
    disabled,
    onDrag: (progress) => commit(toStep(min + progress * span, range)),
  })

  // one wide pill that is cut to length: nothing is laid out again while it moves
  const clipPath = useTransform(edge, (at) => `inset(0 ${Math.max(0, room - at)}px 0 0 round 22px)`)
  const grip = useTransform(edge, (at) => `translateX(${at - 16}px)`)
  const endOpacity = useTransform(edge, (at) =>
    clamp(1 - (at - minPill) / Math.max(1, room - minPill), 0, 1),
  )

  const handleKeyDown = (event: KeyboardEvent) => {
    const next = disabled ? null : toKeyValue(event.key, current, range)
    if (next === null) return
    event.preventDefault()
    if (next === current) return
    skipMotion()
    commit(next)
  }

  const toText = (index: number) => String(toStep(min + index * step, range))
  const spoken = (amount: number) => (unit ? `${amount} ${unit}` : String(amount))

  return (
    <div
      data-slot="clamped-slider"
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        'group relative w-full max-w-xs rounded-full bg-foreground/[0.07] p-1 text-base font-semibold select-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <div
        ref={track}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={spoken(current)}
        aria-disabled={disabled || undefined}
        onKeyDown={handleKeyDown}
        className="relative h-11 touch-pan-y cursor-grab rounded-full outline-none group-data-disabled:cursor-default group-data-dragging:cursor-grabbing focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        {...handlers}
      >
        <motion.span
          aria-hidden="true"
          style={{ opacity: endOpacity }}
          className="absolute inset-y-0 right-3 flex items-center text-foreground/65"
        >
          {spoken(max)}
        </motion.span>
        <span
          aria-hidden="true"
          className="absolute inset-0 drop-shadow-[0_5px_7px_rgb(0_0_0/0.18)] transition-[filter] duration-200 group-data-dragging:drop-shadow-[0_8px_12px_rgb(0_0_0/0.24)]"
        >
          <motion.span
            style={{ clipPath }}
            className="absolute inset-0 flex items-center gap-1 bg-foreground pl-4 text-background"
          >
            <RollingValue
              index={Math.round((current - min) / step)}
              toText={toText}
              widest={Math.max(toText(0).length, String(max).length)}
            />
            {unit}
            <motion.span
              style={{ transform: grip }}
              className="absolute left-0 h-4 w-[3px] rounded-full bg-background/65 transition-colors duration-150 group-data-dragging:bg-background"
            />
          </motion.span>
        </span>
      </div>
      {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
    </div>
  )
}
