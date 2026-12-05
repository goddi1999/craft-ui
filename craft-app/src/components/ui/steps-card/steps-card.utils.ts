import type { StepsWeek } from './steps-card.types'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** A `Date` or ISO date string as a local date (a bare `new Date('2026-06-29')` would be UTC). */
export function toLocalDate(value: Date | string) {
  if (value instanceof Date) return value
  const match = ISO_DATE.exec(value)
  if (!match) return new Date(value)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** "29 Jun – 5 Jul" in the given locale. */
export function formatWeekRange(start: Date | string, locale: string) {
  const first = toLocalDate(start)
  const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  return `${format.format(first)} – ${format.format(addDays(first, 6))}`
}

/** The seven days of a week with their short and long names. */
export function weekDays(start: Date | string, locale: string) {
  const first = toLocalDate(start)
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'short' })
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(first, index)
    return { short: short.format(date), long: long.format(date) }
  })
}

/** Highest day across every week, so bar heights compare between weeks. */
export function highestDay(weeks: StepsWeek[]) {
  return Math.max(0, ...weeks.flatMap((week) => week.days))
}

export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}
