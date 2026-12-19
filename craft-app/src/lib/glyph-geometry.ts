import { ExtrudeGeometry, Path, Shape, Vector2, type BufferGeometry } from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

import { FILM_FONT, paint } from './film'

/** Turns letters of any installed font into solid shapes, by tracing them on a canvas. */

const TRACED = 256
const MARGIN = 64

type Outline = Vector2[]

/** Walks round everything that is inked and returns closed lines, in px of the canvas. */
function trace(alpha: Uint8ClampedArray, width: number, height: number): Outline[] {
  const at = (x: number, y: number) => alpha[(y * width + x) * 4 + 3]
  const HALF = 127.5
  // where the line crosses each edge between two pixels, and which crossing comes next
  const next = new Map<number, number>()
  const points = new Map<number, Vector2>()
  const across = (x: number, y: number) => {
    const key = (y * width + x) * 2
    points.set(key, new Vector2(x + (HALF - at(x, y)) / (at(x + 1, y) - at(x, y)), y))
    return key
  }
  const down = (x: number, y: number) => {
    const key = (y * width + x) * 2 + 1
    points.set(key, new Vector2(x, y + (HALF - at(x, y)) / (at(x, y + 1) - at(x, y))))
    return key
  }
  for (let y = 0; y < height - 1; y++)
    for (let x = 0; x < width - 1; x++) {
      const corners = [at(x, y), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)].map((value) => value > HALF)
      // go round the cell: ink is entered at one crossing and left at the next
      const ways = [() => across(x, y), () => down(x + 1, y), () => across(x, y + 1), () => down(x, y)]
      const into: number[] = []
      const out: number[] = []
      for (let i = 0; i < 4; i++) {
        if (corners[i] === corners[(i + 1) % 4]) continue
        ;(corners[i] ? out : into).push(ways[i]())
      }
      for (const [i, from] of out.entries()) next.set(from, into[i])
    }
  const lines: Outline[] = []
  while (next.size > 0) {
    const [start] = next.keys()
    const line: Outline = []
    for (let key: number | undefined = start; key !== undefined && next.has(key); ) {
      const point = points.get(key)
      if (point) line.push(point)
      const following = next.get(key)
      next.delete(key)
      key = following
    }
    if (line.length > 8) lines.push(line)
  }
  return lines
}

/** Drops points that lie on the line between their neighbours (Douglas and Peucker). */
function simplify(line: Outline, slack: number): Outline {
  const [first, last] = [line[0], line[line.length - 1]]
  const way = last.clone().sub(first)
  const length = way.lengthSq()
  let [far, at] = [0, 0]
  for (let i = 1; i < line.length - 1; i++) {
    const off = line[i].clone().sub(first)
    // to the stretch between the two ends, not to the endless line: a corner may lie beyond them
    const along = length < 1e-6 ? 0 : Math.min(1, Math.max(0, off.dot(way) / length))
    const distance = off.addScaledVector(way, -along).length()
    if (distance > far) [far, at] = [distance, i]
  }
  if (far <= slack) return [first, last]
  return [...simplify(line.slice(0, at + 1), slack).slice(0, -1), ...simplify(line.slice(at), slack)]
}

/** Makes one point of points closer than `gap`. A bevel wider than a tiny rounding would cross itself. */
function merge(line: Outline, gap: number): Outline {
  const merged: Outline = []
  for (const point of line) {
    const last = merged.at(-1)
    if (last && last.distanceTo(point) < gap) last.lerp(point, 0.5)
    else merged.push(point.clone())
  }
  if (merged.length > 3 && merged[0].distanceTo(merged[merged.length - 1]) < gap) merged.pop()
  return merged
}

const area = (line: Outline) =>
  line.reduce((sum, point, i) => sum + point.cross(line[(i + 1) % line.length]), 0) / 2

function holds(line: Outline, { x, y }: Vector2) {
  let inside = false
  for (let i = 0, j = line.length - 1; i < line.length; j = i++)
    if (line[i].y > y !== line[j].y > y && x < ((line[j].x - line[i].x) * (y - line[i].y)) / (line[j].y - line[i].y) + line[i].x)
      inside = !inside
  return inside
}

export type Glyphs = {
  geometry: BufferGeometry
  /** How wide the text is, where the font size is 1. */
  width: number
}

/**
 * The text as one solid, with a font size of 1. It stands on y = 0 and starts at x = 0; `depth` is how
 * thick it is.
 */
export function glyphGeometry(text: string, { depth = 0.2, bevel = 0.008, weight = 600, spacing = -0.02 } = {}): Glyphs {
  const font = (ctx: CanvasRenderingContext2D) => {
    ctx.font = `${weight} ${TRACED}px ${FILM_FONT}`
    ctx.letterSpacing = `${spacing * TRACED}px`
  }
  let measured = 0
  paint(1, 1, (ctx) => {
    font(ctx)
    measured = ctx.measureText(text).width
  })
  const [width, height] = [Math.ceil(measured) + MARGIN * 2, TRACED + MARGIN * 2]
  const base = TRACED * 0.8 + MARGIN
  const canvas = paint(width, height, (ctx) => {
    font(ctx)
    ctx.fillText(text, MARGIN, base)
  })
  const data = canvas.getContext('2d')?.getImageData(0, 0, width, height).data
  const lines = data ? trace(data, width, height).map((line) => simplify([...line, line[0]], 0.28).slice(0, -1))
    .map((line) => merge(line, Math.max(1, bevel * TRACED * 1.5))) : []
  const placed = lines
    .map((line) => line.map(({ x, y }) => new Vector2((x - MARGIN) / TRACED, (base - y) / TRACED)))
    .filter((line) => Math.abs(area(line)) > 1e-4)
  // a line with the other turn is a hole, and belongs to the smallest outline round it
  const turn = Math.sign(placed.reduce((most, line) => (Math.abs(area(line)) > Math.abs(most) ? area(line) : most), 0))
  const solids = placed.filter((line) => Math.sign(area(line)) === turn)
  const holes = placed.filter((line) => Math.sign(area(line)) !== turn)
  const shapes = solids.map((line) => ({ line, shape: new Shape(line) }))
  for (const hole of holes) {
    const around = shapes.filter(({ line }) => holds(line, hole[0]))
    around.sort((a, b) => Math.abs(area(a.line)) - Math.abs(area(b.line)))[0]?.shape.holes.push(new Path(hole))
  }
  const solid = new ExtrudeGeometry(
    shapes.map(({ shape }) => shape),
    { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 1 },
  )
  return { geometry: toCreasedNormals(solid, 0.6), width: measured / TRACED }
}
