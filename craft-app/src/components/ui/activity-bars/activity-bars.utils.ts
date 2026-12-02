const ordinal = (day: number) => {
  const rem100 = day % 100
  if (rem100 >= 11 && rem100 <= 13) return `${day}th`
  return `${day}${['th', 'st', 'nd', 'rd'][day % 10] ?? 'th'}`
}

/** `Mar 13th` */
export function formatDay(date: Date) {
  const month = date.toLocaleString('en-US', { month: 'short' })
  return `${month} ${ordinal(date.getDate())}`
}

/** `2:22:41 PM` */
export function formatClock(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
