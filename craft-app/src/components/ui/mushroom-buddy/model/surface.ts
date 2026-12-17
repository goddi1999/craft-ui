import * as THREE from 'three'

/** A point of a surface: `u` runs along its columns and `v` along its rows, both 0 to 1. */
export type SurfaceAt = (u: number, v: number) => readonly [x: number, y: number, z: number]

export type SurfaceOptions = {
  columns: number
  rows: number
  /** Blueprint lines along `u` and `v`. */
  lines: readonly [number, number]
  /** The first and last column meet, as around a sphere. */
  closed?: boolean
}

/** How many shapes a surface remembers: enough for a page full of buddies that stand still. */
const REMEMBERED = 48

/**
 * A grid of points laid over a shape described by a function. `shape` lays it again, which is how
 * the eyes and the bill change without new geometry. With a `key` the result is remembered, because
 * many buddies share one head, and it would be worked out again for each of them in every picture.
 */
export function createSurface({ columns, rows, lines, closed = false }: SurfaceOptions) {
  const across = columns + 1
  const count = across * (rows + 1)
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
  const grid = new Float32Array(count * 2)
  const index: number[] = []

  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const i = row * across + column
      grid.set([(column / columns) * lines[0], (row / rows) * lines[1]], i * 2)
      if (row === rows || column === columns) continue
      index.push(i, i + across, i + 1, i + 1, i + across, i + across + 1)
    }
  }
  geometry.setAttribute('position', position)
  geometry.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2))
  geometry.setIndex(index)

  /** The shared column of a closed surface gets one normal, or a crease would show. */
  const joinSeam = () => {
    const normal = geometry.getAttribute('normal')
    const first = new THREE.Vector3()
    const last = new THREE.Vector3()
    for (let row = 0; row <= rows; row++) {
      const a = row * across
      const b = a + columns
      first.fromBufferAttribute(normal, a).add(last.fromBufferAttribute(normal, b)).normalize()
      normal.setXYZ(a, first.x, first.y, first.z)
      normal.setXYZ(b, first.x, first.y, first.z)
    }
  }

  const remembered = new Map<string, { position: Float32Array; normal: Float32Array }>()

  /** Puts a shape to the end of the line, and drops the first one when there are too many. */
  const remember = (key: string) => {
    const [oldest] = remembered.size < REMEMBERED ? [] : remembered.keys()
    const room = oldest === undefined ? undefined : remembered.get(oldest)
    if (oldest !== undefined) remembered.delete(oldest)
    const copy = room ?? {
      position: new Float32Array(count * 3),
      normal: new Float32Array(count * 3),
    }
    copy.position.set(position.array)
    copy.normal.set(geometry.getAttribute('normal').array)
    remembered.set(key, copy)
  }

  const shape = (at: SurfaceAt, key?: string) => {
    const known = key === undefined ? undefined : remembered.get(key)
    if (key !== undefined && known) {
      const normal = geometry.getAttribute('normal')
      position.array.set(known.position)
      normal.array.set(known.normal)
      position.needsUpdate = normal.needsUpdate = true
      remembered.delete(key)
      remembered.set(key, known)
      return
    }
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        position.setXYZ(row * across + column, ...at(column / columns, row / rows))
      }
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
    if (closed) joinSeam()
    if (key !== undefined) remember(key)
  }

  return { geometry, shape }
}

const TAU = Math.PI * 2

/** One stitch of the wool texture per rib and row, upright on the outside. */
function stitchUvs(columns: number, rows: number, ribs: number, stitches: number) {
  const uv = new Float32Array((columns + 1) * (rows + 1) * 2)
  for (let i = 0; i < uv.length / 2; i++) {
    const column = i % (columns + 1)
    const row = Math.floor(i / (columns + 1))
    // half a rib aside, because a rib is highest at a whole number
    uv.set([(column / columns) * ribs + 0.5, (1 - row / rows) * stitches], i * 2)
  }
  return new THREE.BufferAttribute(uv, 2)
}

/** The smooth line through a profile. */
export const outline = (profile: readonly (readonly [radius: number, y: number])[]) =>
  new THREE.CatmullRomCurve3(
    profile.map(([radius, y]) => new THREE.Vector3(radius, y, 0)),
    false,
    'centripetal',
  )

/** A shape turned around the y axis, stretched to an ellipse. `profile` runs from top to bottom. */
export function turned(
  profile: readonly (readonly [radius: number, y: number])[],
  {
    depth = 1,
    lines = [16, 8],
    bend = () => 0,
    knit,
  }: {
    /** Depth of the ellipse, as a share of its width. */
    depth?: number
    lines?: SurfaceOptions['lines']
    /** Moves a height forward. */
    bend?: (y: number) => number
    /** Raises ribs around the shape, and lays one column of stitches on each. */
    knit?: { ribs: number; height: number; stitch: number; coarse?: boolean }
  } = {},
) {
  const curve = outline(profile)
  const point = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  const columns = knit ? knit.ribs * (knit.coarse ? 4 : 8) : 72
  const rows = knit && !knit.coarse ? 112 : 64
  const surface = createSurface({ columns, rows, lines, closed: true })
  surface.shape((u, v) => {
    curve.getPointAt(v, point)
    curve.getTangentAt(v, tangent)
    const angle = u * TAU
    // ribs run together at the tip, and flatten where the edge turns in
    const raised =
      Math.min(point.x / 0.9, 1) ** 1.5 * (1 - 0.65 * THREE.MathUtils.smoothstep(v, 0.68, 0.8))
    const rib = knit
      ? knit.height * raised * (Math.abs(Math.cos(u * knit.ribs * Math.PI)) - 0.6)
      : 0
    const radius = Math.max(point.x - tangent.y * rib, 0)
    const y = point.y + tangent.x * rib
    return [Math.sin(angle) * radius, y, Math.cos(angle) * radius * depth + bend(y)]
  })
  if (knit) {
    const stitches = Math.round(curve.getLength() / knit.stitch)
    surface.geometry.setAttribute('uv', stitchUvs(columns, rows, knit.ribs, stitches))
  }
  return surface.geometry
}
