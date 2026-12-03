import type { PRACTICE_RINGS_COLOR_IDS } from './practice-rings.constants'

export type PracticeRingsColor = (typeof PRACTICE_RINGS_COLOR_IDS)[number]

/**
 * Days as rings that fill toward a daily goal, newest at the right, paged a week (or
 * `pageSize` days) at a time. Rings fill in with a short stagger on load and on each page.
 */
export type PracticeRingsProps = {
  /** Minutes practised per day, keyed by local date `YYYY-MM-DD`. Missing days are 0. */
  minutesByDate: Readonly<Record<string, number>>
  /** Daily goal in minutes; a ring is full at the goal. */
  goalMinutes: number
  /** The last day of the first page, `YYYY-MM-DD`. @default today (local) */
  today?: string
  /** Ring colour, one of the 11 palette names. @default 'blue' */
  color?: PracticeRingsColor
  /** Days per page. @default 7 */
  pageSize?: number
  /** How many pages back the learner may go. @default 8 */
  maxPages?: number
  /** @default 'Practice time' */
  title?: string
  /** Called with the page index; 0 is the page that ends on `today`. */
  onPageChange?: (page: number) => void
  className?: string
}
