import { TICK_COUNT } from './combo-chart-card.constants'

type Point = { x: number; y: number }

/** A round step (1, 2, 2.5 or 5 × 10ⁿ) so `count` steps cover `max`. */
function niceStep(max: number, count: number) {
  const raw = max / count
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / magnitude
  const nice =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * magnitude
}

/** Axis from 0 to a round maximum, with its tick values. */
export function niceScale(max: number, count = TICK_COUNT) {
  const step = max > 0 ? niceStep(max, count) : 1
  const ticks = Array.from({ length: count + 1 }, (_, index) => index * step)
  return { max: step * count, ticks }
}

export function linearPath(points: Point[]) {
  return points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join('')
}

/** Monotone cubic (Fritsch–Carlson): smooth, but never overshoots past a peak or a dip. */
export function monotonePath(points: Point[]) {
  if (points.length < 3) return linearPath(points)
  const last = points.length - 1
  const slopes = points.slice(0, last).map((point, index) => {
    const next = points[index + 1]
    return (next.y - point.y) / (next.x - point.x)
  })
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0]
    if (index === last) return slopes[last - 1]
    const before = slopes[index - 1]
    const after = slopes[index]
    return before * after <= 0 ? 0 : (before + after) / 2
  })
  slopes.forEach((slope, index) => {
    if (slope === 0) {
      tangents[index] = 0
      tangents[index + 1] = 0
      return
    }
    const a = tangents[index] / slope
    const b = tangents[index + 1] / slope
    const length = a * a + b * b
    if (length > 9) {
      const scale = 3 / Math.sqrt(length)
      tangents[index] = scale * a * slope
      tangents[index + 1] = scale * b * slope
    }
  })

  let path = `M${points[0].x},${points[0].y}`
  for (let index = 0; index < last; index += 1) {
    const from = points[index]
    const to = points[index + 1]
    const third = (to.x - from.x) / 3
    path += `C${from.x + third},${from.y + tangents[index] * third} ${to.x - third},${to.y - tangents[index + 1] * third} ${to.x},${to.y}`
  }
  return path
}
