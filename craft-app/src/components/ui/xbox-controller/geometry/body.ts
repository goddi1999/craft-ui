import * as THREE from 'three'

import { creaseAt, FRONT_LEAN, LEAN_FROM, PANEL, STATIONS, STICK, STICKS } from './dimensions'

const LAST = STATIONS.length - 1
/** Rings along one half of the body, rings that close the tip, and points around each ring. */
const RINGS = 150
const CAP = 10
const AROUND = 96
/** Grid lines of the drawing around a ring, and the mm between two along the body. */
const GRID_AROUND = 40
const GRID_STEP = 4.2

const spline = (points: THREE.Vector3[]) => new THREE.CatmullRomCurve3(points, false, 'centripetal')
const outer = spline(STATIONS.map(({ outer: [x, y], edge }) => new THREE.Vector3(x, y, edge)))
const inner = spline(STATIONS.map(({ inner: [x, y], edge }) => new THREE.Vector3(x, y, edge)))

const mix = THREE.MathUtils.lerp

/** Station values between two stations, eased so that the surface has no visible ribs. */
function depths(along: number) {
  const at = along * LAST
  const i = Math.min(LAST - 1, Math.floor(at))
  const f = at - i
  const read = (key: 'front' | 'back' | 'square') => {
    const [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map(
      (k) => STATIONS[THREE.MathUtils.clamp(k, 0, LAST)][key],
    )
    // uniform Catmull-Rom
    return (
      0.5 *
      (2 * p1 +
        (p2 - p0) * f +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f +
        (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
    )
  }
  return { front: read('front'), back: read('back'), square: read('square') }
}

/** How far the panel around the guide button lies behind the face, with a soft crease. */
function panelDrop(x: number, y: number) {
  const inside = y - creaseAt(x)
  const soft = 0.5
  return PANEL.slope * soft * Math.log1p(Math.exp(Math.min(40, inside / soft)))
}

/** The shell sinks below the dish of each stick, so that it never shows through. */
function stickWell(x: number, y: number) {
  const near = Math.min(...STICKS.map(([sx, sy]) => Math.hypot(x - sx, y - sy)))
  return STICK.well * (1 - THREE.MathUtils.smoothstep(near, STICK.collar - 3.8, STICK.collar - 1.8))
}

/**
 * A point on the body. `along` runs from the middle (0) to the grip's tip (1); `turn` goes once
 * around the section, starting at the outside edge and crossing the front first.
 */
export function bodyPoint(along: number, turn: number, mirror = 1, shrink = 1) {
  const a = outer.getPoint(along)
  const b = inner.getPoint(along)
  const { front, back, square } = depths(along)
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  const radius = (Math.abs(cos) ** square + Math.abs(sin) ** square) ** (-1 / square)
  const across = cos * radius * shrink
  const depth = sin * radius * shrink
  const point = new THREE.Vector3(
    mix(b.x, a.x, (across + 1) / 2),
    mix(b.y, a.y, (across + 1) / 2),
    a.z + depth * (depth > 0 ? front - a.z : a.z - back),
  )
  // the lean fades out along the grip, where the stations already carry the sweep
  point.z -= Math.max(0, depth) * FRONT_LEAN * (point.y - LEAN_FROM) * (1 - along) ** 0.5
  if (depth > 0) point.z -= panelDrop(point.x, point.y) * Math.min(1, depth * 2)
  point.x *= mirror
  if (depth > 0) point.z -= stickWell(point.x, point.y)
  return point
}

const tipDirection = new THREE.Vector3(-0.16, -1, -0.2).normalize()
/** How far the grip's end bulges past its last section, in mm. */
const TIP_BULGE = 1.3

/** The same, continued past the tip: the last sections shrink and close the grip. */
function shellPoint(ring: number, turn: number, mirror: number) {
  if (ring <= RINGS) return bodyPoint(ring / RINGS, turn, mirror)
  const close = (ring - RINGS) / CAP
  const point = bodyPoint(1, turn, 1, 1 - close)
  point.addScaledVector(tipDirection, (1 - (1 - close) ** 2) * TIP_BULGE)
  point.x *= mirror
  return point
}

/** Arc length along the body at each ring, in grid steps, so that the cells come out square. */
const gridAlong = (() => {
  const at = [0]
  for (let ring = 1; ring <= RINGS + CAP; ring++) {
    const step = [0, Math.PI / 2, Math.PI].reduce(
      (sum, turn) => sum + shellPoint(ring, turn, 1).distanceTo(shellPoint(ring - 1, turn, 1)),
      0,
    )
    at.push(at[ring - 1] + step / 3 / GRID_STEP)
  }
  return at
})()

export type ShellSide = 'front' | 'back'

/** One of the two shells. `aGrid` holds the drawing's grid: a line runs at every whole number. */
export function shellGeometry(side: ShellSide) {
  const from = side === 'front' ? 0 : Math.PI
  const half = AROUND / 2
  const columns = (RINGS + CAP) * 2 + 1
  const position: number[] = []
  const grid: number[] = []
  const index: number[] = []
  for (let column = 0; column < columns; column++) {
    const signed = column - (RINGS + CAP)
    const ring = Math.abs(signed)
    for (let k = 0; k <= half; k++) {
      const point = shellPoint(ring, from + (k / half) * Math.PI, signed < 0 ? -1 : 1)
      position.push(point.x, point.y, point.z)
      grid.push(Math.sign(signed) * gridAlong[ring], ((k / half) * GRID_AROUND) / 2)
      if (column > 0 && k > 0) {
        const b = column * (half + 1) + k
        const a = b - half - 1
        index.push(a - 1, a, b - 1, b - 1, a, b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('aGrid', new THREE.Float32BufferAttribute(grid, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** The shell's grid lines as curves, for the drawings. */
export function shellGrid(side: ShellSide) {
  const from = side === 'front' ? 0 : Math.PI
  const lines: THREE.Vector3[][] = []
  for (const mirror of [-1, 1]) {
    for (let k = 1; k < GRID_AROUND / 2; k++) {
      const turn = from + (k / (GRID_AROUND / 2)) * Math.PI
      lines.push(
        Array.from({ length: RINGS + CAP + 1 }, (_, ring) => shellPoint(ring, turn, mirror)),
      )
    }
    let next = mirror < 0 ? 1 : 0
    for (let ring = 0; ring <= RINGS + CAP; ring++) {
      if (gridAlong[ring] < next) continue
      next += 1
      lines.push(
        Array.from({ length: 49 }, (_, k) => shellPoint(ring, from + (k / 48) * Math.PI, mirror)),
      )
    }
  }
  return lines
}

export type Surface = (x: number, y: number) => number

/** Samples a shell's depth over a fine grid, so that parts can be laid onto it. */
export function surfaceOf(geometry: THREE.BufferGeometry, side: ShellSide): Surface {
  const step = 0.5
  const [x0, y0, columns, rows] = [-82, -62, 329, 221]
  const sign = side === 'front' ? 1 : -1
  const depth = new Float32Array(columns * rows).fill(-Infinity)
  const { array } = geometry.getAttribute('position')
  const index = geometry.getIndex()!.array
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3]
    const [ax, ay, bx, by, cx, cy] = [
      array[a],
      array[a + 1],
      array[b],
      array[b + 1],
      array[c],
      array[c + 1],
    ]
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    if (Math.abs(area) < 1e-9) continue
    const left = Math.ceil((Math.min(ax, bx, cx) - x0) / step)
    const right = Math.floor((Math.max(ax, bx, cx) - x0) / step)
    const bottom = Math.ceil((Math.min(ay, by, cy) - y0) / step)
    const top = Math.floor((Math.max(ay, by, cy) - y0) / step)
    for (let row = bottom; row <= top; row++) {
      for (let column = left; column <= right; column++) {
        const x = x0 + column * step
        const y = y0 + row * step
        const v = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area
        const w = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area
        if (v < -1e-4 || w < -1e-4 || v + w > 1.0001) continue
        const z = sign * (array[a + 2] * (1 - v - w) + array[b + 2] * v + array[c + 2] * w)
        const cell = row * columns + column
        if (z > depth[cell]) depth[cell] = z
      }
    }
  }
  const read = (column: number, row: number) => {
    const value = depth[row * columns + column]
    return Number.isFinite(value) ? value : -12
  }
  return (x, y) => {
    const column = THREE.MathUtils.clamp((x - x0) / step, 0, columns - 1.001)
    const row = THREE.MathUtils.clamp((y - y0) / step, 0, rows - 1.001)
    const [c, r] = [Math.floor(column), Math.floor(row)]
    const [fx, fy] = [column - c, row - r]
    return (
      sign *
      mix(mix(read(c, r), read(c + 1, r), fx), mix(read(c, r + 1), read(c + 1, r + 1), fx), fy)
    )
  }
}
