import { ChevronLeft, ChevronRight } from 'lucide-react'

import {
  SLEEP_CIRCUMFERENCE,
  SLEEP_DRAW_MS,
  SLEEP_EASE,
  SLEEP_RING,
} from './sleep-score-card.constants'
import type { SleepSegment, SleepWeekSwitcherProps } from './sleep-score-card.types'

const ARROW =
  'grid size-7 place-items-center rounded-lg text-muted-foreground outline-none transition-[transform,color,background-color] duration-150 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35'

/** The white "‹ 29 Jun – 5 Jul ›" pill. */
export function SleepWeekSwitcher({
  label,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
}: SleepWeekSwitcherProps) {
  return (
    <div
      data-slot="sleep-score-card-week"
      className="inline-flex h-9 items-center gap-1 rounded-xl bg-background px-1 shadow-xs ring-1 ring-border/60"
    >
      <button
        type="button"
        aria-label="Previous week"
        disabled={!canPrevious}
        onClick={onPrevious}
        className={ARROW}
      >
        <ChevronLeft aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="px-1 text-sm font-medium whitespace-nowrap tabular-nums">
        {label}
      </span>
      <button
        type="button"
        aria-label="Next week"
        disabled={!canNext}
        onClick={onNext}
        className={ARROW}
      >
        <ChevronRight aria-hidden className="size-4" />
      </button>
    </div>
  )
}

type SleepArcProps = {
  segment: SleepSegment
  index: number
  drawn: boolean
  dimmed: boolean
  reduceMotion: boolean
  onHover: (index: number) => void
}

/** One metric's arc: its track, and the filled part drawn by stroke-dashoffset. */
export function SleepArc({ segment, index, drawn, dimmed, reduceMotion, onHover }: SleepArcProps) {
  const center = SLEEP_RING.box / 2
  const shown = drawn ? segment.filled : 0
  const common = {
    cx: center,
    cy: center,
    r: SLEEP_RING.radius,
    fill: 'none',
    strokeWidth: SLEEP_RING.stroke,
    strokeLinecap: 'round' as const,
    // circles start at 3 o'clock; turn them so 0° is 12 o'clock
    transform: `rotate(${segment.angle - 90} ${center} ${center})`,
  }

  return (
    <g
      onMouseEnter={() => onHover(index)}
      className="transition-opacity duration-200"
      style={{ opacity: dimmed ? 0.35 : 1 }}
    >
      <circle
        {...common}
        stroke="var(--chart-card-track)"
        strokeDasharray={`${segment.length} ${SLEEP_CIRCUMFERENCE}`}
      />
      <circle
        {...common}
        stroke={segment.color}
        strokeDasharray={`${SLEEP_CIRCUMFERENCE} ${SLEEP_CIRCUMFERENCE}`}
        strokeDashoffset={SLEEP_CIRCUMFERENCE - shown}
        style={{
          opacity: shown > 0.5 ? 1 : 0,
          transition: reduceMotion
            ? undefined
            : `stroke-dashoffset ${SLEEP_DRAW_MS}ms ${SLEEP_EASE} ${index * 120}ms, opacity 120ms ${index * 120}ms`,
        }}
      />
    </g>
  )
}
