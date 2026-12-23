import type { Rgb } from './voice-glow.types'

export function toRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

/** The colour at `at` (0 to 1, wraps) of a row of colours that closes into a ring. */
export function colorAt(colors: readonly Rgb[], at: number): Rgb {
  const place = (((at % 1) + 1) % 1) * colors.length
  const from = colors[Math.floor(place) % colors.length]
  const to = colors[(Math.floor(place) + 1) % colors.length]
  const mix = place - Math.floor(place)
  return [0, 1, 2].map((part) => from[part] + (to[part] - from[part]) * mix) as unknown as Rgb
}

const hill = (at: number, center: number, width: number) =>
  Math.exp(-(((at - center) / width) ** 2))

/**
 * How high the glow stands at `at` (0 left, 1 right) while listening, from 0 to 1. A wide hill
 * in the middle with two smaller ones that wander, so it never looks the same twice.
 */
export function voiceShape(at: number, seconds: number): number {
  const main = hill(at, 0.5 + 0.06 * Math.sin(seconds * 1.3), 0.24)
  const left = 0.45 * hill(at, 0.3 + 0.08 * Math.sin(seconds * 2.1 + 1), 0.12)
  const right = 0.45 * hill(at, 0.7 + 0.08 * Math.sin(seconds * 1.7 + 4), 0.12)
  const ripple = 0.08 * Math.sin(at * 38 + seconds * 9)
  return Math.min(1, Math.max(0, main + left + right + ripple))
}

/** While thinking: one hill, eased at both ends of its way like a pendulum. */
export function thinkingShape(at: number, seconds: number, turnsPerSecond: number, width: number) {
  const center = 0.5 + 0.44 * Math.sin(seconds * turnsPerSecond * Math.PI * 2)
  return hill(at, center, width)
}

/** Moves `value` towards `target`, `rate` times per second; the frame length does not matter. */
export function follow(value: number, target: number, rate: number, seconds: number) {
  return target + (value - target) * Math.exp(-rate * seconds)
}

/** How loud the newest piece of sound is, 0 to 1. Speech sits low, so it is lifted. */
export function loudness(samples: Uint8Array): number {
  let sum = 0
  for (const sample of samples) sum += ((sample - 128) / 128) ** 2
  return Math.min(1, Math.sqrt(sum / samples.length) * 3.2)
}
