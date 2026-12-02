export type Point = { x: number; y: number }
export type Curve = { d: string; xs: Float64Array; ys: Float64Array }

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Monotone cubic (Fritsch–Carlson) tangents, so the curve never overshoots the data. */
function tangents(points: readonly Point[]) {
  const n = points.length
  const slopes: number[] = []
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1].x - points[i].x
    slopes.push(dx === 0 ? 0 : (points[i + 1].y - points[i].y) / dx)
  }
  const m = new Array<number>(n)
  m[0] = slopes[0] ?? 0
  m[n - 1] = slopes[n - 2] ?? 0
  for (let i = 1; i < n - 1; i++) {
    m[i] = slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2
  }
  for (let i = 0; i < n - 1; i++) {
    if (slopes[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
      continue
    }
    const a = m[i] / slopes[i]
    const b = m[i + 1] / slopes[i]
    const s = a * a + b * b
    if (s > 9) {
      const t = 3 / Math.sqrt(s)
      m[i] = t * a * slopes[i]
      m[i + 1] = t * b * slopes[i]
    }
  }
  return m
}

const bezier = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
}

/** A smooth SVG path through the points, plus a dense (x, y) table to read heights from. */
export function buildCurve(points: readonly Point[], samples: number): Curve {
  if (points.length < 2) {
    const p = points[0] ?? { x: 0, y: 0 }
    return { d: `M${p.x},${p.y}`, xs: Float64Array.of(p.x), ys: Float64Array.of(p.y) }
  }
  const m = tangents(points)
  const perSegment = Math.max(4, Math.ceil(samples / (points.length - 1)))
  const xs: number[] = []
  const ys: number[] = []
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p3 = points[i + 1]
    const third = (p3.x - p0.x) / 3
    const c1 = { x: p0.x + third, y: p0.y + m[i] * third }
    const c2 = { x: p3.x - third, y: p3.y - m[i + 1] * third }
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p3.x},${p3.y}`
    for (let k = i === 0 ? 0 : 1; k <= perSegment; k++) {
      const t = k / perSegment
      xs.push(bezier(p0.x, c1.x, c2.x, p3.x, t))
      ys.push(bezier(p0.y, c1.y, c2.y, p3.y, t))
    }
  }
  return { d, xs: Float64Array.from(xs), ys: Float64Array.from(ys) }
}

/** Height of the curve at x, by binary search in its sample table. */
export function yAt(curve: Curve, x: number) {
  const { xs, ys } = curve
  if (x <= xs[0]) return ys[0]
  const last = xs.length - 1
  if (x >= xs[last]) return ys[last]
  let lo = 0
  let hi = last
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (xs[mid] <= x) lo = mid
    else hi = mid
  }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo] || 1)
  return ys[lo] + (ys[hi] - ys[lo]) * t
}
