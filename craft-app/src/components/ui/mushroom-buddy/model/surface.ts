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

/**
 * A grid of points laid over a shape described by a function. `shape` lays it again, which is how
 * the eyes and the bill change without new geometry.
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

  const shape = (at: SurfaceAt) => {
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        position.setXYZ(row * across + column, ...at(column / columns, row / rows))
      }
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
    if (closed) joinSeam()
  }

  return { geometry, shape }
}

const TAU = Math.PI * 2

/** A shape turned around the y axis, stretched to an ellipse. `profile` runs from top to bottom. */
export function turned(
  profile: readonly (readonly [radius: number, y: number])[],
  {
    depth = 1,
    lines = [16, 8],
    bend = () => 0,
  }: {
    /** Depth of the ellipse, as a share of its width. */
    depth?: number
    lines?: SurfaceOptions['lines']
    /** Moves a height forward. */
    bend?: (y: number) => number
  } = {},
) {
  const curve = new THREE.CatmullRomCurve3(
    profile.map(([radius, y]) => new THREE.Vector3(radius, y, 0)),
    false,
    'centripetal',
  )
  const point = new THREE.Vector3()
  const surface = createSurface({ columns: 72, rows: 64, lines, closed: true })
  surface.shape((u, v) => {
    curve.getPointAt(v, point)
    const radius = Math.max(point.x, 0)
    const angle = u * TAU
    return [Math.sin(angle) * radius, point.y, Math.cos(angle) * radius * depth + bend(point.y)]
  })
  return surface.geometry
}
