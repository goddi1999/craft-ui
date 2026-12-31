import { lerp, round } from './text-dna.utils'

type Point = readonly [x: number, y: number]
type Contour = readonly Point[]
/** The outline first, then its holes. */
export type Outline = readonly Contour[]

const SAMPLES = 56
const CURVE_STEPS = 8

/** Reads a path made of M, L, Q and Z into straight pieces. */
function flatten(path: string): Point[][] {
  const contours: Point[][] = []
  for (const [, command, rest] of path.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number)
    const line = contours[contours.length - 1]
    if (command === 'M') contours.push([[n[0], n[1]]])
    else if (command === 'L') line.push([n[0], n[1]])
    else if (command === 'Q') {
      const [x, y] = line[line.length - 1]
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const t = step / CURVE_STEPS
        const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t]
        line.push([a * x + b * n[0] + c * n[2], a * y + b * n[1] + c * n[3]])
      }
    }
  }
  return contours
}

const area = (contour: Contour) =>
  contour.reduce((sum, [x, y], i) => {
    const [nx, ny] = contour[(i + 1) % contour.length]
    return sum + (x * ny - nx * y) / 2
  }, 0)

const middle = (contour: Contour): Point => [
  contour.reduce((sum, [x]) => sum + x, 0) / contour.length,
  contour.reduce((sum, [, y]) => sum + y, 0) / contour.length,
]

/** The same number of points on every contour, clockwise from the top left corner. */
function resample(contour: Point[]): Contour {
  const points = area(contour) < 0 ? [...contour].reverse() : contour
  let first = 0
  points.forEach(([x, y], i) => {
    if (x + y < points[first][0] + points[first][1]) first = i
  })
  const ring = [...points.slice(first), ...points.slice(0, first), points[first]]
  const lengths = ring.slice(1).map(([x, y], i) => Math.hypot(x - ring[i][0], y - ring[i][1]))
  const total = lengths.reduce((sum, length) => sum + length, 0)
  let piece = 0
  let before = 0
  return Array.from({ length: SAMPLES }, (_, i) => {
    const at = (i / SAMPLES) * total
    while (piece < lengths.length - 1 && before + lengths[piece] < at) before += lengths[piece++]
    const share = lengths[piece] ? (at - before) / lengths[piece] : 0
    const [[ax, ay], [bx, by]] = [ring[piece], ring[piece + 1]]
    return [lerp(ax, bx, share), lerp(ay, by, share)] as const
  })
}

export const toOutline = (path: string): Outline =>
  flatten(path)
    .sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))
    .map(resample)

type Place = { x: number; y: number; scale: number }

/**
 * A shape on its way from one outline to another. Holes pair up with holes; one without a partner
 * opens from, or closes to, the middle of the shape.
 */
export function morphPath(from: Outline, to: Outline, share: number, a: Place, b: Place) {
  const count = Math.max(from.length, to.length)
  let path = ''
  for (let i = 0; i < count; i++) {
    const start = from[i] ?? Array<Point>(SAMPLES).fill(middle(from[0]))
    const end = to[i] ?? Array<Point>(SAMPLES).fill(middle(to[0]))
    for (let p = 0; p < SAMPLES; p++) {
      const x = lerp(a.x + start[p][0] * a.scale, b.x + end[p][0] * b.scale, share)
      const y = lerp(a.y + start[p][1] * a.scale, b.y + end[p][1] * b.scale, share)
      path += `${p ? 'L' : 'M'}${round(x)} ${round(y)}`
    }
    path += 'Z'
  }
  return path
}
