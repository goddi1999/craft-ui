import type { ComponentProps } from 'react'

import type { ChartColor } from '@/components/ui/chart-card'

/** One part of the score, e.g. Duration 49 of 50. */
export type SleepMetric = {
  /** e.g. "Duration". */
  label: string
  /** What was measured, after the label: "Duration: 7h 50m". */
  detail: string
  score: number
  /** The most this metric can add; sizes its segment of the ring. */
  max: number
  /** Palette key. @default lavender, pink, blue, then the series colours */
  color?: ChartColor
}

export type SleepWeek = {
  /** The first night of the week, a `Date` or an ISO date like `'2026-06-29'`. */
  start: Date | string
  metrics: SleepMetric[]
}

export type SleepScoreCardProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  /** Oldest first. The switcher pages through them; keep the same metrics in each. */
  weeks: SleepWeek[]
  /** The shown week (controlled). */
  weekIndex?: number
  /** The first shown week (uncontrolled). @default the last week */
  defaultWeekIndex?: number
  onWeekIndexChange?: (index: number) => void
  /** Card label. @default 'Sleep score' */
  title?: string
  /** The word under the label, from the score as a 0–100 percent. @default Excellent / Good / Fair / Poor */
  rate?: (percent: number) => string
  /** Locale for the week range. @default 'en-GB' */
  locale?: string
}

export type SleepWeekSwitcherProps = {
  label: string
  canPrevious: boolean
  canNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export type SleepSegment = {
  metric: SleepMetric
  color: string
  /** Rotation of the segment's start, degrees clockwise from 12 o'clock. */
  angle: number
  /** Drawable arc length between the round caps, px along the circle. */
  length: number
  /** Filled part of `length`. */
  filled: number
}
