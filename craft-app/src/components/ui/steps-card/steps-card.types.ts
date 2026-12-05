import type { ComponentProps } from 'react'

import type { ChartColor } from '@/components/ui/chart-card'

/** One week of daily step counts, Monday-or-whatever first: day 0 is `start`. */
export type StepsWeek = {
  /** The first day of the week, a `Date` or an ISO date like `'2026-06-29'`. */
  start: Date | string
  /** Seven daily step counts, starting on `start`. */
  days: number[]
}

export type StepsCardProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  /** Oldest first. The switcher pages through them. */
  weeks: StepsWeek[]
  /** The shown week (controlled). */
  weekIndex?: number
  /** The first shown week (uncontrolled). @default the last week */
  defaultWeekIndex?: number
  onWeekIndexChange?: (index: number) => void
  /** Bar colour, a palette key. @default 'mint' */
  accent?: ChartColor
  /** Card label. @default 'Steps' */
  title?: string
  /** Daily goal; draws a dashed line across the bars. */
  goal?: number
  /** Top of the bar scale. @default the highest day across all weeks (or the goal), plus headroom */
  max?: number
  /** Locale for day names and the week range. @default 'en-GB' */
  locale?: string
}

export type StepsWeekSwitcherProps = {
  label: string
  canPrevious: boolean
  canNext: boolean
  onPrevious: () => void
  onNext: () => void
}
