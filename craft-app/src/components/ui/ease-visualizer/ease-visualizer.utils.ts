import { SIZE } from './ease-visualizer.constants'

export type ValueRange = { low: number; high: number }

/**
 * The values the graph shows. Most eases stay between 0 and 1; one that overshoots (back,
 * elastic) gets half the scale, like GSAP's, and anything wilder is fitted as a whole.
 */
export function toRange(values: number[]): ValueRange {
  const low = Math.min(0, ...values)
  const high = Math.max(1, ...values)
  if (low >= 0 && high <= 1) return { low: 0, high: 1 }
  if (low >= -0.5 && high <= 1.5) return { low: -0.5, high: 1.5 }
  return { low, high }
}

/** A value's height in the 500-high graph, 0 at the top. */
export const toY = (value: number, { low, high }: ValueRange) =>
  SIZE - ((value - low) / (high - low)) * SIZE

/** The curve as one SVG path through every sample. */
export function toPath(values: number[], range: ValueRange) {
  const last = values.length - 1
  return values
    .map((value, i) => {
      const x = ((i / last) * SIZE).toFixed(1)
      const y = toY(value, range).toFixed(1)
      return `${i === 0 ? 'M' : 'L'}${x},${y}`
    })
    .join(' ')
}
