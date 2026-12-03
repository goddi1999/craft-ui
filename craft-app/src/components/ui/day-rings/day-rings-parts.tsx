import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  EASE_OUT,
  RING_BOX,
  RING_DRAW,
  RING_RADIUS,
  RING_STAGGER,
  RING_STROKE,
} from './day-rings.constants'
import { clamp01, type DateFormats } from './day-rings.utils'

type DayRingProps = {
  date: Date
  value: number
  goal: number
  unit: string
  isToday: boolean
  /** Position in the row, for the draw stagger. */
  order: number
  reduceMotion: boolean
  formats: DateFormats
}

/** One day: weekday, a ring filled toward the goal, and the day of the month inside. */
export function DayRing({
  date,
  value,
  goal,
  unit,
  isToday,
  order,
  reduceMotion,
  formats,
}: DayRingProps) {
  const progress = goal > 0 ? clamp01(value / goal) : 0
  const strong = isToday || progress >= 1
  const center = RING_BOX / 2

  return (
    <li className="flex min-w-0 flex-col items-center gap-2">
      <span
        aria-hidden
        className={cn(
          'w-full truncate text-center text-sm',
          isToday ? 'font-medium text-foreground' : 'text-muted-foreground',
        )}
      >
        {formats.weekday.format(date)}
      </span>
      <span className="relative grid aspect-square w-full max-w-12 place-items-center">
        <svg
          viewBox={`0 0 ${RING_BOX} ${RING_BOX}`}
          aria-hidden
          className="absolute inset-0 size-full"
        >
          <circle
            cx={center}
            cy={center}
            r={RING_RADIUS}
            fill="none"
            strokeWidth={RING_STROKE}
            className="stroke-foreground/10"
          />
          {/* starts at twelve o'clock and runs clockwise */}
          <g transform={`rotate(-90 ${center} ${center})`}>
            {progress > 0 && (
              <motion.circle
                cx={center}
                cy={center}
                r={RING_RADIUS}
                fill="none"
                stroke="var(--day-ring)"
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                initial={reduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: progress }}
                transition={{ duration: RING_DRAW, ease: EASE_OUT, delay: order * RING_STAGGER }}
              />
            )}
          </g>
        </svg>
        <span
          aria-hidden
          className={cn(
            'relative text-base tabular-nums',
            strong ? 'font-semibold text-foreground' : 'text-muted-foreground',
          )}
        >
          {date.getDate()}
        </span>
      </span>
      <span className="sr-only">
        {`${formats.full.format(date)}${isToday ? ', today' : ''}: ${value} of ${goal} ${unit}`}
      </span>
    </li>
  )
}

/** A round chevron that steps one page earlier or later. */
export function PageButton({
  direction,
  disabled,
  onClick,
}: {
  direction: 'earlier' | 'later'
  disabled: boolean
  onClick: () => void
}) {
  const Icon = direction === 'earlier' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      aria-label={direction === 'earlier' ? 'Earlier days' : 'Later days'}
      disabled={disabled}
      onClick={onClick}
      className="grid size-7 place-items-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35"
    >
      <Icon className="size-4" />
    </button>
  )
}
