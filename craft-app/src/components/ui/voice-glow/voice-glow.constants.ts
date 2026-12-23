import type { VoiceGlowColor, VoiceGlowLook } from './voice-glow.types'

/** Left to right across the glow. The row drifts, so every colour passes every place. */
export const GLOW_COLORS: readonly VoiceGlowColor[] = [
  'pink',
  'purple',
  'indigo',
  'blue',
  'cyan',
  'mint',
  'green',
  'amber',
  'orange',
  'rose',
]

export const GLOW_LOOKS = ['pixel', 'soft'] as const
export const GLOW_STATES = ['idle', 'listening', 'thinking'] as const

/** Size of one square in px, and how much of it is drawn. */
export const CELL: Record<VoiceGlowLook, { size: number; fill: number }> = {
  pixel: { size: 4, fill: 3 },
  soft: { size: 3, fill: 3 },
}

/** 4 × 4 ordered dither: a square is drawn when the glow there is brighter than its number. */
export const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (rank) => (rank + 0.5) / 16,
)

/** The glow follows a louder voice at once and lets go slowly, like a level meter. */
export const FOLLOW = { rise: 18, fall: 4 } as const
/** How fast it comes and goes when the state changes, per second. */
export const PRESENCE_RATE = 5

/** Shares of the height: the strip that is always there, and what the voice adds. */
export const LISTENING = { floor: 0.08, voice: 0.92 } as const
/** While thinking, one hill goes from side to side. */
export const THINKING = { floor: 0.1, hill: 0.55, width: 0.16, turnsPerSecond: 0.32 } as const

/** How far the colours drift per second, as a share of the row. */
export const COLOR_DRIFT = 0.06
export const DEFAULT_HEIGHT = 56
