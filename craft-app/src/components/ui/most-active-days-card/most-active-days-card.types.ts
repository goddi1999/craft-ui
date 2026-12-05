import type { ComponentProps, ReactNode } from 'react'

import type { ChartColor } from '@/components/ui/chart-card'

export type ActiveDay = {
  /** Stable id, also what `selectedDay` refers to. */
  id: string
  /** Under the bar, e.g. "Mon". */
  label: string
  /** In the headline and for screen readers, e.g. "Monday, Nov 24". @default label */
  fullLabel?: string
  value: number
}

export type MostActiveDaysCardProps = Omit<ComponentProps<'section'>, 'title'> & {
  /** In order, oldest first. A new set of ids replays the grow-in. */
  days: ActiveDay[]
  /** Card label when no bar is hovered. @default 'Most active days' */
  title?: string
  /** How many of the busiest days get the accent and a marker. @default 3 */
  highlightCount?: number
  /** Formats a value for the headline and labels. @default toLocaleString */
  format?: (value: number) => string
  /** Controlled selected day id. */
  selectedDay?: string | null
  /** Initially selected day id when uncontrolled. @default null */
  defaultSelectedDay?: string | null
  /** Fires on click, Enter or Space on a bar. */
  onSelectedDayChange?: (id: string) => void
  /** Palette colour of the busiest days; quieter days mix it into the track. @default 'pink' */
  accent?: ChartColor
  /** Top-right slot of the header, e.g. a `ChartCardPeriod`. */
  action?: ReactNode
}
