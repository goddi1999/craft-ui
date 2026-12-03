const DAY_MS = 86_400_000

/** Today's local date as `YYYY-MM-DD`. */
export function localToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** `count` dates ending `offset` days before `end`, oldest first. Dates are read as UTC days. */
export function datesEnding(end: string, count: number, offset = 0): string[] {
  const last = Date.parse(`${end}T00:00:00Z`) - offset * DAY_MS
  return Array.from({ length: count }, (_, index) =>
    new Date(last - (count - 1 - index) * DAY_MS).toISOString().slice(0, 10),
  )
}

/** How far the ring is filled, 0 to 1. */
export function goalProgress(minutes: number, goalMinutes: number): number {
  if (goalMinutes <= 0) return 0
  return Math.min(1, Math.max(0, minutes / goalMinutes))
}

const asDay = (date: string) => new Date(`${date}T00:00:00Z`)

export function weekdayLabel(date: string): string {
  return asDay(date).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })
}

export function dayOfMonth(date: string): number {
  return asDay(date).getUTCDate()
}

/** "27 Nov – 3 Dec" for a page's first and last day. */
export function rangeLabel(first: string, last: string): string {
  const format = (date: string) =>
    asDay(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return `${format(first)} – ${format(last)}`
}
