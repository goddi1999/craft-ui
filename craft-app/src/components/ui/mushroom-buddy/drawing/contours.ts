/** A point of an outline. Everything is measured in heights of the picture, from its top left. */
type Point = { x: number; y: number }

export type Contour = {
  /** Number of the shape it belongs to. */
  part: number
  /** Closed, clockwise, from the top. `at` is how far along the outline a point sits, 0 to 1. */
  points: readonly (Point & { at: number })[]
  /** Where a pen would set its points: where the line runs level, upright or halfway between. */
  anchors: readonly (Point & { at: number })[]
  box: { left: number; top: number; right: number; bottom: number }
  area: number
}

/** East, south, west, north: a step, then the pixels ahead on the right and on the left. */
const WAYS = [
  { step: [1, 0], right: [0, 0], left: [0, -1] },
  { step: [0, 1], right: [-1, 0], left: [0, 0] },
  { step: [-1, 0], right: [-1, -1], left: [-1, 0] },
  { step: [0, -1], right: [0, -1], left: [-1, -1] },
] as const
/** Smaller patches are leftovers between two shapes, as a share of the picture. */
const LEAST_AREA = 0.00012
/** Pixels to each side that a point is averaged with. Takes the stairs out of the line. */
const SOFTEN = 4
const EIGHTH = Math.PI / 4

const lookUp = <T>(list: readonly T[], index: number) =>
  list[((index % list.length) + list.length) % list.length]

const soften = (points: readonly Point[], reach: number): Point[] =>
  points.map((_, i) => {
    const sum = { x: 0, y: 0 }
    for (let k = -reach; k <= reach; k++) {
      const { x, y } = lookUp(points, i + k)
      sum.x += x
      sum.y += y
    }
    return { x: sum.x / (reach * 2 + 1), y: sum.y / (reach * 2 + 1) }
  })

/** Lets the outline begin straight above its middle, so that it does not jump while the shape turns. */
function fromTheTop(points: readonly Point[], middle: number) {
  let start = 0
  points.forEach(({ x, y }, i) => {
    const best = points[start]
    const isNear = Math.abs(x - middle) <= 1
    if (isNear && (Math.abs(best.x - middle) > 1 || y < best.y)) start = i
  })
  return [...points.slice(start), ...points.slice(0, start)]
}

function anchorsOf(points: Contour['points'], apart: number, others: readonly Point[]) {
  const reach = Math.max(3, Math.round(points.length * 0.02))
  const wayAt = (i: number) => {
    const [a, b] = [lookUp(points, i - reach), lookUp(points, i + reach)]
    return Math.atan2(b.y - a.y, b.x - a.x)
  }
  const isFree = (point: Point, among: readonly Point[], room: number) =>
    among.every(({ x, y }) => Math.hypot(point.x - x, point.y - y) >= room)
  const anchors: Contour['points'][number][] = []
  // two shapes that touch share a point
  const add = (point: Contour['points'][number]) => {
    if (isFree(point, anchors, apart) && isFree(point, others, apart * 0.7)) anchors.push(point)
  }
  add(points[0])
  let before = wayAt(0)
  let way = before
  let last = Math.round(way / EIGHTH) * EIGHTH
  points.forEach((point, i) => {
    const now = wayAt(i)
    // the short way around, so that a full turn adds up
    way += Math.atan2(Math.sin(now - before), Math.cos(now - before))
    before = now
    if (Math.abs(way - last) < EIGHTH) return
    last = Math.round(way / EIGHTH) * EIGHTH
    add(point)
  })
  return anchors
}

/**
 * The outer outline of every patch of equal numbers in a picture; 0 is empty. It walks along the
 * edges between pixels with the patch on its right, and turns wherever the patch does.
 */
export function traceContours(
  labels: Uint8Array,
  width: number,
  height: number,
  apart: number,
): Contour[] {
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : labels[y * width + x]
  const walked = new Uint8Array(width * height)
  const contours: Contour[] = []

  const walk = (startX: number, startY: number, part: number) => {
    const points: Point[] = []
    let [x, y, way, area] = [startX, startY, 0, 0]
    do {
      const { step } = WAYS[way]
      if (way === 0) walked[y * width + x] = 1
      points.push({ x: x + step[0] / 2, y: y + step[1] / 2 })
      area += (x * step[1] - y * step[0]) / 2
      x += step[0]
      y += step[1]
      const { right, left } = WAYS[way]
      if (at(x + right[0], y + right[1]) !== part) way = (way + 1) % 4
      else if (at(x + left[0], y + left[1]) === part) way = (way + 3) % 4
    } while (x !== startX || y !== startY || way !== 0)
    return { points, area }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const part = labels[y * width + x]
      if (part === 0 || walked[y * width + x] || at(x, y - 1) === part) continue
      const { points, area } = walk(x, y, part)
      // a hole is walked the other way around: what fills it has an outline of its own
      if (area < LEAST_AREA * width * height) continue
      const reach = Math.min(SOFTEN, Math.floor(points.length / 24))
      const smooth = soften(soften(points, reach), reach)
      const middle = smooth.reduce((sum, point) => sum + point.x, 0) / smooth.length
      const loop = fromTheTop(smooth, middle).filter((_, i) => i % 2 === 0)
      const steps = loop.map((point, i) => {
        const next = lookUp(loop, i + 1)
        return Math.hypot(next.x - point.x, next.y - point.y)
      })
      const length = steps.reduce((sum, step) => sum + step, 0)
      let done = 0
      const outline = loop.map((point, i) => {
        const share = done / length
        done += steps[i]
        return { x: point.x / height, y: point.y / height, at: share }
      })
      const [xs, ys] = [outline.map((p) => p.x), outline.map((p) => p.y)]
      contours.push({
        part,
        points: outline,
        anchors: anchorsOf(
          outline,
          apart,
          contours.flatMap(({ anchors }) => anchors),
        ),
        box: {
          left: Math.min(...xs),
          top: Math.min(...ys),
          right: Math.max(...xs),
          bottom: Math.max(...ys),
        },
        area: area / height ** 2,
      })
    }
  }
  return contours
}
