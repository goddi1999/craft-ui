import { useReducedMotion } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'

import { ChartCard, ChartCardHeader } from '@/components/ui/chart-card'

import type { MostActiveDaysCardProps } from './most-active-days-card.types'
import { defaultFormat, ordinal, rankTopDays } from './most-active-days-card.utils'
import { DayBar } from './most-active-days-card-parts'

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * A week (or any run of days) of activity as rounded bars, the busiest few marked in the accent.
 * Hover or focus a bar to read its day in the headline; click, Enter or Space selects it, e.g. to
 * drive an `ActivityRingsCard` beside it. Arrow keys move between bars.
 */
export function MostActiveDaysCard({
  days,
  title = 'Most active days',
  highlightCount = 3,
  format = defaultFormat,
  selectedDay,
  defaultSelectedDay = null,
  onSelectedDayChange,
  accent = 'pink',
  action,
  className,
  ...props
}: MostActiveDaysCardProps) {
  const reduceMotion = useReducedMotion() === true
  const [uncontrolledDay, setUncontrolledDay] = useState(defaultSelectedDay)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  const selected = selectedDay !== undefined ? selectedDay : uncontrolledDay
  const ranks = rankTopDays(days, highlightCount)
  const max = Math.max(0, ...days.map((day) => day.value))
  const total = days.reduce((sum, day) => sum + day.value, 0)
  const peak = days.find((day) => ranks.get(day.id) === 1)
  const hovered = days.find((day) => day.id === hoveredId)
  const hoveredRank = hovered ? ranks.get(hovered.id) : undefined
  const selectedIndex = days.findIndex((day) => day.id === selected)
  const tabStop = Math.min(focusIndex ?? Math.max(0, selectedIndex), days.length - 1)

  const header = hovered
    ? {
        label: hovered.fullLabel ?? hovered.label,
        value: hovered.value,
        caption: hoveredRank
          ? ordinal(hoveredRank)
          : `${max > 0 ? Math.round((hovered.value / max) * 100) : 0}% of the busiest day`,
      }
    : {
        label: title,
        value: total,
        caption: peak ? `Total · peak on ${peak.fullLabel ?? peak.label}` : 'Total',
      }

  const handleSelect = (id: string) => {
    if (selectedDay === undefined) setUncontrolledDay(id)
    onSelectedDayChange?.(id)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = days.length - 1
    let next: number | undefined
    if (event.key in STEP) next = Math.min(last, Math.max(0, tabStop + STEP[event.key]))
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = last
    if (next === undefined) return
    event.preventDefault()
    buttons.current[next]?.focus()
  }

  return (
    <ChartCard data-slot="most-active-days-card" accent={accent} className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={format}
        caption={header.caption}
        action={action}
        valueKey={hovered?.id ?? 'total'}
      />
      <div
        // a new set of days (another period) grows in again
        key={days.map((day) => day.id).join()}
        role="group"
        aria-label={`${title}, ${days.length} days`}
        className="flex h-44 items-stretch gap-2"
      >
        {days.map((day, index) => (
          <DayBar
            key={day.id}
            day={day}
            index={index}
            max={max}
            rank={ranks.get(day.id)}
            selected={day.id === selected}
            dimmed={hovered !== undefined && hovered.id !== day.id}
            tabbable={index === tabStop}
            reduceMotion={reduceMotion}
            format={format}
            buttonRef={(element) => {
              buttons.current[index] = element
            }}
            onActiveChange={setHoveredId}
            onSelect={handleSelect}
            onFocusIndex={setFocusIndex}
            onKeyDown={handleKeyDown}
          />
        ))}
      </div>
    </ChartCard>
  )
}
