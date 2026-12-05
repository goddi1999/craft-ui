import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { ChartCard, useCountUp } from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  STEPS_BAR_MS,
  STEPS_BAR_RADIUS,
  STEPS_EASE,
  STEPS_HEADROOM,
  STEPS_STAGGER_MS,
} from './steps-card.constants'
import type { StepsCardProps } from './steps-card.types'
import { formatWeekRange, highestDay, sum, weekDays } from './steps-card.utils'
import { StepsWeekSwitcher } from './steps-card-parts'

const NEXT_KEYS: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index, last) => Math.min(last, index + 1),
  ArrowUp: (index, last) => Math.min(last, index + 1),
  ArrowLeft: (index) => Math.max(0, index - 1),
  ArrowDown: (index) => Math.max(0, index - 1),
  Home: () => 0,
  End: (_, last) => last,
}

/**
 * Weekly steps: a count-up total, a week switcher and seven tall bars over their own tracks.
 * Hover or focus a day (arrow keys walk them) to outline its bar and read it in the headline.
 */
export function StepsCard({
  weeks,
  weekIndex,
  defaultWeekIndex,
  onWeekIndexChange,
  accent = 'mint',
  title = 'Steps',
  goal,
  max,
  locale = 'en-GB',
  className,
  ...props
}: StepsCardProps) {
  const reduceMotion = useReducedMotion() === true
  const [uncontrolledWeek, setUncontrolledWeek] = useState(defaultWeekIndex ?? weeks.length - 1)
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const [grown, setGrown] = useState(false)
  const barRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const currentIndex = weekIndex ?? uncontrolledWeek
  const week = weeks[currentIndex]
  const days = weekDays(week.start, locale)
  const scale = max ?? Math.max(highestDay(weeks), goal ?? 0) * STEPS_HEADROOM
  const active = hovered ?? focused
  const headline =
    active === null
      ? { label: title, value: sum(week.days), suffix: 'total steps' }
      : { label: days[active].long, value: week.days[active], suffix: 'steps' }
  const shown = useCountUp(headline.value)

  const handleWeekChange = (next: number) => {
    setUncontrolledWeek(next)
    onWeekIndexChange?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = NEXT_KEYS[event.key]
    if (!move || focused === null) return
    event.preventDefault()
    barRefs.current[move(focused, days.length - 1)]?.focus()
  }

  return (
    <ChartCard accent={accent} data-slot="steps-card" className={className} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p key={headline.label} className="truncate text-sm text-muted-foreground">
            {headline.label}
          </p>
          <p className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-3xl font-medium tracking-tight tabular-nums">
              {Math.round(shown).toLocaleString(locale)}
            </span>
            <span className="text-sm text-muted-foreground">{headline.suffix}</span>
          </p>
        </div>
        <StepsWeekSwitcher
          label={formatWeekRange(week.start, locale)}
          canPrevious={currentIndex > 0}
          canNext={currentIndex < weeks.length - 1}
          onPrevious={() => handleWeekChange(currentIndex - 1)}
          onNext={() => handleWeekChange(currentIndex + 1)}
        />
      </div>

      <div
        role="group"
        aria-label={`${title}, ${formatWeekRange(week.start, locale)}`}
        className="relative flex gap-2.5 sm:gap-3"
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHovered(null)}
      >
        {days.map((day, index) => {
          const steps = week.days[index]
          const hidden = grown ? Math.max(0, 1 - steps / scale) * 100 : 100
          const isActive = active === index

          return (
            <button
              key={day.short + index}
              ref={(node) => {
                barRefs.current[index] = node
              }}
              type="button"
              tabIndex={index === (focused ?? 0) ? 0 : -1}
              aria-label={`${day.long}: ${steps.toLocaleString(locale)} steps`}
              onMouseEnter={() => setHovered(index)}
              onFocus={() => setFocused(index)}
              onBlur={() => setFocused(null)}
              className="group/day flex min-w-0 flex-1 flex-col items-center gap-2 outline-none"
            >
              <span
                className="relative h-48 w-full rounded-xl bg-(--chart-card-track) outline-2 outline-offset-[3px] transition-[outline-color] duration-150"
                style={{
                  outlineColor: isActive ? 'var(--chart-card-accent)' : 'transparent',
                }}
              >
                <span
                  className="absolute inset-0 bg-(--chart-card-accent)"
                  style={{
                    clipPath: `inset(${hidden}% 0 0 0 round ${STEPS_BAR_RADIUS}px)`,
                    transition: reduceMotion
                      ? undefined
                      : `clip-path ${STEPS_BAR_MS}ms ${STEPS_EASE} ${index * STEPS_STAGGER_MS}ms`,
                  }}
                />
              </span>
              <span
                className={cn(
                  'text-xs transition-colors duration-150',
                  isActive ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {day.short}
              </span>
            </button>
          )
        })}

        {goal !== undefined && goal <= scale ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-48"
            data-slot="steps-card-goal"
          >
            <div
              className="absolute inset-x-0 border-t-2 border-dashed border-foreground/35"
              style={{ bottom: `${(goal / scale) * 100}%` }}
            >
              <span className="absolute right-0 bottom-1 rounded-md bg-background/90 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums shadow-xs">
                Goal {goal.toLocaleString(locale)}
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </ChartCard>
  )
}
