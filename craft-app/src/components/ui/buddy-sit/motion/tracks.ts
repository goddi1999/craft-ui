/*
 * Keys and what lies between them. Every value of the body is its own line of keys, so that parts
 * can start and stop at different times.
 */

const EASES = {
  linear: (t: number) => t,
  /** Gathers speed: falling, or being thrown. */
  in: (t: number) => t * t,
  /** Arrives softly: what follows a hit, or reaches a top. */
  out: (t: number) => 1 - (1 - t) ** 3,
  /** From rest to rest, by its own force. */
  inOut: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
} as const

/** A value at a time, and how it gets there from the key before. */
export type Key = readonly [at: number, value: number, ease?: keyof typeof EASES]

/** The value at `time`; before the first key and after the last it stays. */
export const track = (keys: readonly Key[]) => (time: number) => {
  if (time <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [at, value, ease = 'inOut'] = keys[i]
    if (time > at) continue
    const [before, from] = keys[i - 1]
    return from + (value - from) * EASES[ease]((time - before) / (at - before))
  }
  return keys[keys.length - 1][1]
}

/**
 * A throw from one height to another in `seconds`, `over` the higher of the two at its top. Only
 * gravity acts on the way, so it rises ever slower and comes down ever faster.
 */
export function flight(from: number, to: number, over: number, seconds: number) {
  const top = Math.max(from, to) + over
  const [up, down] = [Math.sqrt(top - from), Math.sqrt(top - to)]
  const gravity = (2 * (up + down) ** 2) / seconds ** 2
  const speed = Math.sqrt(2 * gravity * (top - from))
  return (time: number) => from + speed * time - (gravity * time ** 2) / 2
}

/** Goes from 1 to -1 and back, once in every `period`. */
export const sway = (seconds: number, period: number, late = 0) =>
  Math.cos((seconds / period - late) * Math.PI * 2)
