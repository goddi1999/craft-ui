import type { LipSyncFrame } from './buddy-lip-sync.types'

/** 0:07.0 */
export const formatTime = (seconds: number) => {
  const tenths = Math.max(Math.round(seconds * 10), 0)
  return `${Math.floor(tenths / 600)}:${String(Math.floor(tenths / 10) % 60).padStart(2, '0')}.${tenths % 10}`
}

export const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high)

/** Which family of mouths a frame belongs to, for its colour on the timeline. */
export const familyOf = ({ kind, values }: LipSyncFrame) => {
  if (kind === 'rest') return null
  if (kind === 'closed' || values.press > 0.5) return 'closed'
  if (values.round + values.pucker > 0.5) return 'round'
  if (values.wide > 0.5) return 'wide'
  return 'open'
}

/** Seconds between two labels of the ruler, so that about eight fit. */
export const tickStep = (duration: number) =>
  [0.5, 1, 2, 5, 10, 30, 60].find((step) => duration / step <= 9) ?? 120
