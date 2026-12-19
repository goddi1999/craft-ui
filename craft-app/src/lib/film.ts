/** Small tools for motion that is written as a function of time. */

export type Track = (time: number) => number

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))

/** 0 to 1 between two moments, soft at both ends. */
export const ease = (time: number, from: number, to: number) => {
  const x = clamp((time - from) / (to - from))
  return x * x * (3 - 2 * x)
}

/** A smooth line through key poses that never swings past them (monotone cubic). */
export function track(...keys: (readonly [time: number, value: number])[]): Track {
  const gaps = keys.slice(1).map(([t], i) => t - keys[i][0])
  const rises = keys.slice(1).map(([, v], i) => (v - keys[i][1]) / gaps[i])
  const slopes = keys.map((_, i) => {
    const [before, after] = [rises[i - 1], rises[i]]
    if (before === undefined || after === undefined) return before ?? after ?? 0
    if (before * after <= 0) return 0
    const [a, b] = [2 * gaps[i] + gaps[i - 1], gaps[i] + 2 * gaps[i - 1]]
    return (a + b) / (a / before + b / after)
  })
  return (time) => {
    if (time <= keys[0][0]) return keys[0][1]
    const next = keys.findIndex(([t]) => t > time)
    if (next < 0) return keys[keys.length - 1][1]
    const i = next - 1
    const s = (time - keys[i][0]) / gaps[i]
    const [from, to] = [keys[i][1], keys[next][1]]
    return (
      from * (1 + 2 * s) * (1 - s) ** 2 +
      slopes[i] * gaps[i] * s * (1 - s) ** 2 +
      to * s * s * (3 - 2 * s) +
      slopes[next] * gaps[i] * s * s * (s - 1)
    )
  }
}

/** The same numbers in the same order each time. */
export function dice(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

export const FILM_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter Variable", Inter, system-ui, sans-serif'

/** Paints on a fresh canvas that is `detail` times as fine as the size given. */
export function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, detail = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * detail)
  canvas.height = Math.round(height * detail)
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.scale(detail, detail)
    draw(ctx)
  }
  return canvas
}
