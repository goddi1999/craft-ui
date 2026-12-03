import type { ComponentProps } from 'react'

import type { DAY_RINGS_COLORS } from './day-rings.constants'

export type DayRingsColor = (typeof DAY_RINGS_COLORS)[number]

/** One day's total. `date` is a `Date` or a local `YYYY-MM-DD` string. */
export type DayRingsEntry = {
  date: Date | string
  value: number
}

export type DayRingsProps = Omit<ComponentProps<'section'>, 'color'> & {
  /** One entry per day, oldest first; the last entry is today. */
  days: DayRingsEntry[]
  /** Daily target; a ring closes when the day reaches it. */
  goal: number
  /** @default 'Practice time' */
  title?: string
  /** Unit after the numbers in the summary. @default 'min' */
  unit?: string
  /** Days per page; earlier days are a page back. @default 7 */
  pageSize?: number
  /** Theme accent for the rings. @default 'blue' */
  color?: DayRingsColor
  /** Locale for weekday and date labels. @default the browser's */
  locale?: string
}
