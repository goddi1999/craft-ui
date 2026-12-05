import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { ChartCard, useCountUp } from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import { SLEEP_RING } from './sleep-score-card.constants'
import type { SleepScoreCardProps } from './sleep-score-card.types'
import { defaultRate, formatWeekRange, toSegments } from './sleep-score-card.utils'
import { SleepArc, SleepWeekSwitcher } from './sleep-score-card-parts'

/**
 * A sleep score as a segmented ring: one arc per metric, sized by what it can add and filled by
 * what it scored, with the total counting up in the centre and a row per metric below. Hover or
 * focus a row or arc to focus that metric.
 */
export function SleepScoreCard({
  weeks,
  weekIndex,
  defaultWeekIndex,
  onWeekIndexChange,
  title = 'Sleep score',
  rate = defaultRate,
  locale = 'en-GB',
  className,
  ...props
}: SleepScoreCardProps) {
  const reduceMotion = useReducedMotion() === true
  const [uncontrolledWeek, setUncontrolledWeek] = useState(defaultWeekIndex ?? weeks.length - 1)
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const [drawn, setDrawn] = useState(false)
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const currentIndex = weekIndex ?? uncontrolledWeek
  const week = weeks[currentIndex]
  const segments = toSegments(week.metrics)
  const score = week.metrics.reduce((sum, metric) => sum + metric.score, 0)
  const max = week.metrics.reduce((sum, metric) => sum + metric.max, 0)
  const percent = max > 0 ? (score / max) * 100 : 0
  const word = rate(percent)
  const active = hovered ?? focused
  const activeMetric = active === null ? undefined : week.metrics[active]
  const shown = useCountUp(activeMetric ? activeMetric.score : score)
  const range = formatWeekRange(week.start, locale)

  const handleWeekChange = (next: number) => {
    setUncontrolledWeek(next)
    onWeekIndexChange?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (focused === null) return
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    rowRefs.current[Math.min(week.metrics.length - 1, Math.max(0, focused + step))]?.focus()
  }

  return (
    <ChartCard data-slot="sleep-score-card" className={className} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-sm text-muted-foreground">{title}</p>
          <p
            key={word}
            className="animate-in fade-in-0 text-3xl font-medium tracking-tight duration-200"
          >
            {word}
          </p>
        </div>
        <SleepWeekSwitcher
          label={range}
          canPrevious={currentIndex > 0}
          canNext={currentIndex < weeks.length - 1}
          onPrevious={() => handleWeekChange(currentIndex - 1)}
          onNext={() => handleWeekChange(currentIndex + 1)}
        />
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-44">
        <svg
          viewBox={`0 0 ${SLEEP_RING.box} ${SLEEP_RING.box}`}
          role="img"
          aria-label={`${title} ${score} of ${max}, ${word}, ${range}`}
          className="size-full overflow-visible"
          onMouseLeave={() => setHovered(null)}
        >
          {segments.map((segment, index) => (
            <SleepArc
              key={segment.metric.label}
              segment={segment}
              index={index}
              drawn={drawn}
              dimmed={active !== null && active !== index}
              reduceMotion={reduceMotion}
              onHover={setHovered}
            />
          ))}
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="flex items-baseline">
            <span className="text-4xl font-medium tracking-tight tabular-nums">
              {Math.round(shown)}
            </span>
            {activeMetric ? (
              <span className="text-base text-muted-foreground tabular-nums">
                /{activeMetric.max}
              </span>
            ) : null}
          </span>
          <span
            key={activeMetric?.label ?? 'total'}
            className="animate-in fade-in-0 text-xs text-muted-foreground duration-200"
          >
            {activeMetric ? activeMetric.label : `of ${max}`}
          </span>
        </div>
      </div>

      <div
        role="list"
        aria-label={`${title} breakdown`}
        className="-mx-1 -mb-1 flex flex-col divide-y divide-border/70 rounded-xl bg-background px-2 dark:bg-muted"
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHovered(null)}
      >
        {segments.map((segment, index) => {
          const { metric } = segment
          const dimmed = active !== null && active !== index

          return (
            <div key={metric.label} role="listitem">
              <button
                ref={(node) => {
                  rowRefs.current[index] = node
                }}
                type="button"
                aria-label={`${metric.label}: ${metric.detail}, ${metric.score} of ${metric.max}`}
                onMouseEnter={() => setHovered(index)}
                onFocus={() => setFocused(index)}
                onBlur={() => setFocused(null)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-1.5 py-3 text-left text-sm outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-ring',
                  dimmed && 'opacity-45',
                )}
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-[3px]"
                  style={{ background: segment.color }}
                />
                <span className="min-w-0 flex-1 truncate text-muted-foreground">
                  {metric.label}: <span className="text-foreground">{metric.detail}</span>
                </span>
                <span className="font-medium tabular-nums">
                  {metric.score}
                  <span className="text-muted-foreground">/{metric.max}</span>
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </ChartCard>
  )
}
