import type { DayRingsColor } from './day-rings.types'

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** A `Date` as is, or a `YYYY-MM-DD` string read as a local date (not UTC midnight). */
export function toDate(value: Date | string) {
  if (value instanceof Date) return value
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const pageCount = (total: number, size: number) => Math.max(1, Math.ceil(total / size))

/** Page 0 is the newest `size` items; each page after it goes further back. */
export function pageSlice<T>(items: readonly T[], page: number, size: number) {
  const end = items.length - page * size
  return items.slice(Math.max(0, end - size), end)
}

/** Black follows the foreground so it stays visible on a dark card. */
export const ringColor = (color: DayRingsColor) =>
  color === 'black' ? 'var(--color-foreground)' : `oklch(var(--oklch-${color}))`

export function dateFormats(locale?: string) {
  return {
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
    full: new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' }),
    range: new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }),
  }
}

export type DateFormats = ReturnType<typeof dateFormats>
