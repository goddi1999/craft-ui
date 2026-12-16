import * as THREE from 'three'

import type { Point } from './dimensions'

const flat = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z)

/** Gives a geometry that has no grid of its own one that never draws a line. */
export function withGrid(geometry: THREE.BufferGeometry, at?: (i: number) => Point) {
  const { count } = geometry.getAttribute('position')
  const grid = new Float32Array(count * 2).fill(0.5)
  if (at) for (let i = 0; i < count; i++) grid.set(at(i), i * 2)
  geometry.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2))
  return geometry
}

export const circle = (radius: number, z: number, segments = 64) =>
  Array.from({ length: segments + 1 }, (_, i) => {
    const turn = (i / segments) * Math.PI * 2
    return flat(Math.cos(turn) * radius, Math.sin(turn) * radius, z)
  })

/** A turned part: `profile` is [radius, z] from the base to the middle of the top. */
export function turned(profile: readonly Point[], spokes: number, segments = 72) {
  const geometry = new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(Math.max(r, 0.0001), z)),
    segments,
  )
  // the lathe turns around y; the controller's parts turn around z
  geometry.rotateX(Math.PI / 2)
  const rows = profile.length
  return withGrid(geometry, (i) => [(Math.floor(i / rows) / segments) * spokes, i % rows])
}

/** Rounds a coarse turned profile with a spline, keeping `profile`'s points on the curve. */
export const smooth = (profile: readonly Point[], steps = 40): Point[] =>
  new THREE.CatmullRomCurve3(
    profile.map(([r, z]) => flat(r, z)),
    false,
    'centripetal',
  )
    .getPoints(steps)
    .map(({ x, y }) => [Math.max(0, x), y])

/** A closed outline through `corners`, each rounded by `radius`. */
export function rounded(corners: readonly Point[], radius: number | readonly number[]): Point[] {
  const out: Point[] = []
  corners.forEach(([x, y], i) => {
    const r = typeof radius === 'number' ? radius : radius[i]
    const [px, py] = corners[(i + corners.length - 1) % corners.length]
    const [nx, ny] = corners[(i + 1) % corners.length]
    const before = Math.hypot(px - x, py - y)
    const after = Math.hypot(nx - x, ny - y)
    const cut = Math.min(r, before / 2, after / 2)
    const a = [x + ((px - x) / before) * cut, y + ((py - y) / before) * cut]
    const b = [x + ((nx - x) / after) * cut, y + ((ny - y) / after) * cut]
    for (let k = 0; k <= 8; k++) {
      const t = k / 8
      out.push([
        (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * x + t * t * b[0],
        (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * y + t * t * b[1],
      ])
    }
  })
  return out
}

export const pill = (width: number, height: number): Point[] => {
  const [w, h] = [width / 2, height / 2]
  return rounded(
    [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ],
    Math.min(w, h) * 1.2,
  )
}

export const loop = (outline: readonly Point[], z: number, scale = 1) =>
  [...outline, outline[0]].map(([x, y]) => flat(x * scale, y * scale, z))

/** A flat part with a rounded rim, standing from `z = -sink` to `height`. */
export function plate(outline: readonly Point[], height: number, sink: number, bevel = 0.5) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height + sink - bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 5,
    curveSegments: 1,
  })
  geometry.translate(0, 0, -sink)
  return withGrid(geometry)
}

/** A line with a round body, for engraved glyphs and for light strips. */
export function cord(points: readonly THREE.Vector3[], radius: number, closed = false) {
  const path = new THREE.CurvePath<THREE.Vector3>()
  points.slice(1).forEach((point, i) => path.add(new THREE.LineCurve3(points[i], point)))
  return withGrid(new THREE.TubeGeometry(path, points.length * 4, radius, 6, closed))
}

type LoftStop = {
  /** Centre of the section: height and depth. */
  at: Point
  halfWidth: number
  halfHeight: number
}

/**
 * A curved, cushion-like part: sections swept along a path in the y/z plane. `ends` says how
 * square the two ends are, 2 for a half round and more for a flatter one.
 */
export function loft(stops: readonly LoftStop[], ends: Point, square: number, gridStep = 2.6) {
  const path = new THREE.CatmullRomCurve3(
    stops.map(({ at: [y, z] }) => flat(0, y, z)),
    false,
    'centripetal',
  )
  const size = new THREE.CatmullRomCurve3(
    stops.map(({ halfWidth, halfHeight }) => flat(halfWidth, halfHeight)),
    false,
    'centripetal',
  )
  const [along, around] = [48, 56]
  const position: number[] = []
  const grid: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const length = path.getLength()
  for (let i = 0; i <= along; i++) {
    const v = 0.5 - 0.5 * Math.cos((i / along) * Math.PI)
    const point = path.getPoint(v)
    const tangent = path.getTangent(v)
    const normal = flat(0, -tangent.z, tangent.y)
    const { x: w, y: h } = size.getPoint(v)
    const reach = Math.abs(2 * v - 1)
    const end = ends[v < 0.5 ? 0 : 1]
    const close = i % along === 0 ? 0 : (1 - reach ** end) ** (1 / end)
    for (let k = 0; k <= around; k++) {
      const turn = (k / around) * Math.PI * 2
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
      const radius = (Math.abs(cos) ** square + Math.abs(sin) ** square) ** (-1 / square)
      const x = cos * radius * w * close
      const up = sin * radius * h * close
      position.push(x, point.y + normal.y * up, point.z + normal.z * up)
      grid.push((v * length) / gridStep, (k / around) * 20)
      uv.push(k / around, v)
      if (i > 0 && k > 0) {
        const b = i * (around + 1) + k
        const a = b - around - 1
        index.push(a - 1, b - 1, a, b - 1, b, a)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('aGrid', new THREE.Float32BufferAttribute(grid, 2))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

type BandStop = {
  at: readonly [x: number, y: number, z: number]
  /** Half the height across the path, in the picture plane, and half the depth. */
  across: number
  deep: number
}

/** A bar swept along a path in the x/y plane, such as a bumper that follows the shoulder. */
export function band(stops: readonly BandStop[], ends: Point, square: number, gridStep = 2.6) {
  const path = new THREE.CatmullRomCurve3(
    stops.map(({ at }) => flat(...at)),
    false,
    'centripetal',
  )
  const size = new THREE.CatmullRomCurve3(
    stops.map(({ across, deep }, i) => flat(across, deep, i * 1e-3)),
    false,
    'centripetal',
  )
  const [along, around] = [64, 48]
  const position: number[] = []
  const grid: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const length = path.getLength()
  for (let i = 0; i <= along; i++) {
    const v = 0.5 - 0.5 * Math.cos((i / along) * Math.PI)
    const point = path.getPoint(v)
    const tangent = path.getTangent(v)
    const normal = flat(-tangent.y, tangent.x).normalize()
    const { x: across, y: deep } = size.getPoint(v)
    const end = ends[v < 0.5 ? 0 : 1]
    const close = i % along === 0 ? 0 : (1 - Math.abs(2 * v - 1) ** end) ** (1 / end)
    for (let k = 0; k <= around; k++) {
      const turn = (k / around) * Math.PI * 2
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
      const radius = (Math.abs(cos) ** square + Math.abs(sin) ** square) ** (-1 / square)
      const up = sin * radius * across * close
      position.push(
        point.x + normal.x * up,
        point.y + normal.y * up,
        point.z + cos * radius * deep * close,
      )
      grid.push((v * length) / gridStep, (k / around) * 16)
      uv.push(k / around, v)
      if (i > 0 && k > 0) {
        const b = i * (around + 1) + k
        const a = b - around - 1
        index.push(a - 1, a, b - 1, b - 1, a, b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('aGrid', new THREE.Float32BufferAttribute(grid, 2))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** Mirrors a part to the other side of the controller, with its faces still turned outwards. */
export function mirrored(geometry: THREE.BufferGeometry) {
  geometry.scale(-1, 1, 1)
  const index = geometry.getIndex()!
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i)
    index.setX(i, index.getX(i + 1))
    index.setX(i + 1, a)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** Every few rings and lines of a loft or band, read back from its vertices. */
export function surfaceLines(geometry: THREE.BufferGeometry, around: number) {
  const position = geometry.getAttribute('position')
  const rings = position.count / around
  const at = (ring: number, k: number) =>
    new THREE.Vector3().fromBufferAttribute(position, ring * around + k)
  const across = Math.floor((rings - 9) / 4)
  return [
    ...Array.from({ length: across + 1 }, (_, i) =>
      Array.from({ length: around }, (_, k) => at(4 + i * 4, k)),
    ),
    ...Array.from({ length: Math.floor(around / 4) }, (_, k) =>
      Array.from({ length: rings }, (_, ring) => at(ring, k * 4)),
    ),
  ]
}
