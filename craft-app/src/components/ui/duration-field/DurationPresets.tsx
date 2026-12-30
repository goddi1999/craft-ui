import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './duration-field.constants'
import { toShort, toSpoken } from './duration-field.utils'

type DurationPresetsProps = {
  presets: readonly number[]
  total: number
  disabled: boolean
  /** Steps aside while a column rolls over it. */
  isHidden: boolean
  onPick: (minutes: number) => void
}

export function DurationPresets({
  presets,
  total,
  disabled,
  isHidden,
  onPick,
}: DurationPresetsProps) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      animate={{
        opacity: isHidden ? 0 : 1,
        transform: `translateY(${isHidden && !reduced ? 6 : 0}px)`,
      }}
      initial={false}
      transition={{ duration: 0.15, ease: EASE_OUT }}
      className="flex justify-center"
    >
      {presets.map((minutes) => (
        <button
          key={minutes}
          type="button"
          aria-label={`${toShort(minutes)}, ${toSpoken(minutes)}`}
          aria-pressed={minutes === total}
          disabled={disabled}
          onClick={() => onPick(minutes)}
          className={cn(
            'h-9 min-w-11 touch-manipulation rounded-full px-3 text-sm text-muted-foreground transition-[color,background-color,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-(--duration-accent) active:scale-[0.97]',
            '[@media(hover:hover)]:hover:text-foreground',
            minutes === total && 'bg-foreground/6 text-foreground',
          )}
        >
          {toShort(minutes)}
        </button>
      ))}
    </motion.div>
  )
}
