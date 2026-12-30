import { DIGIT, HOUR, PAD, SUFFIX } from './duration-field.constants'
import type { DurationUnit } from './duration-field.types'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const toParts = (total: number) => ({
  hours: Math.floor(total / HOUR),
  minutes: total % HOUR,
})

/** The next full step in a direction: 12 goes up to 15 and down to 10. */
export function nextStep(total: number, step: number, direction: 1 | -1) {
  return direction > 0
    ? (Math.floor(total / step) + 1) * step
    : (Math.ceil(total / step) - 1) * step
}

/** "45m", "2h" or "1h 30m". */
export function toShort(total: number) {
  const { hours, minutes } = toParts(total)
  if (!hours) return `${minutes}m`
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

/** "1 hour 30 minutes", as a screen reader should say it. */
export function toSpoken(total: number) {
  const { hours, minutes } = toParts(total)
  const parts = [
    hours > 0 && `${hours} ${hours === 1 ? 'hour' : 'hours'}`,
    (minutes > 0 || !hours) && `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`,
  ]
  return parts.filter(Boolean).join(' ')
}

export const unitWidth = (unit: DurationUnit, digits: number) => PAD + digits * DIGIT + SUFFIX[unit]

/**
 * How much of the ring is blue: the minutes of the running hour. A full hour is a full ring when
 * it was filled up to, and an empty one when the time came down to it.
 */
export function ringShare(minutes: number, growing: boolean) {
  const share = (minutes / HOUR) % 1
  const isFullHour = share < 0.002 || share > 0.998
  if (!isFullHour) return share
  return growing && minutes > 1 ? 1 : 0
}

/** Past its ends a column follows the pointer less and less. */
export function resist(position: number, last: number) {
  if (position < 0) return position * 0.3
  if (position > last) return last + (position - last) * 0.3
  return position
}
