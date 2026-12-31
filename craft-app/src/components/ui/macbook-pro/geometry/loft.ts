import * as THREE from 'three'

/** One ring of a loft: how far it is pulled in from the outline, and how high it is. */
export type Ring = { inset: number; y: number }

type LoftOptions = {
  width: number
  depth: number
  radius: number
  /** From the bottom up. The first and last ring are closed with flat caps. */
  profile: readonly Ring[]
  /** Points on each corner's quarter circle. @default 10 */
  arc?: number
  /** Millimetres one texture tile covers. @default 14 */
  tile?: number
}

/** A quarter-circle edge: `count` steps from the lower surface round to the wall, or back in. */
export function edge(radius: number, y: number, way: 'out' | 'in', count = 6): Ring[] {
  return Array.from({ length: count + 1 }, (_, i) => {
    const a = (i / count) * (Math.PI / 2)
    return way === 'out'
      ? { inset: radius * (1 - Math.sin(a)), y: y + radius * (1 - Math.cos(a)) }
      : { inset: radius * (1 - Math.cos(a)), y: y - radius + radius * Math.sin(a) }
  })
}

/** The outline of a rounded rectangle around the origin, starting in the middle of the back. */
function outline(width: number, depth: number, radius: number, arc: number) {
  const [x, z] = [width / 2 - radius, depth / 2 - radius]
  const corners = [
    [x, -z, -Math.PI / 2],
    [x, z, 0],
    [-x, z, Math.PI / 2],
    [-x, -z, Math.PI],
  ] as const
  const points: [number, number][] = [[0, -depth / 2]]
  for (const [cx, cz, start] of corners) {
    for (let i = 0; i <= arc; i++) {
      const a = start + (i / arc) * (Math.PI / 2)
      points.push([cx + Math.cos(a) * radius, cz + Math.sin(a) * radius])
    }
  }
  // closed with a second point at the start, so that the texture can run round without a jump
  points.push([0, -depth / 2])
  return points
}

/**
 * A slab with rounded corners whose edge follows a profile: the body of the base, the lid, a key.
 * It stands on y = 0 around the origin.
 */
export function loftSlab({ width, depth, radius, profile, arc = 10, tile = 14 }: LoftOptions) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  let count = 0

  const rings = profile.map(({ inset, y }) => {
    const points = outline(
      width - inset * 2,
      depth - inset * 2,
      Math.max(radius - inset, 0.05),
      arc,
    )
    const start = positions.length / 3
    let along = 0
    points.forEach(([x, z], i) => {
      if (i > 0) along += Math.hypot(x - points[i - 1][0], z - points[i - 1][1])
      positions.push(x, y, z)
      uvs.push(along / tile, (y - inset) / tile)
    })
    count = points.length
    return { start, points, y }
  })

  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < count - 1; i++) {
      const [a, b] = [rings[r].start + i, rings[r + 1].start + i]
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }

  // the caps have their own points: a flat face next to a rounded edge keeps its own light
  const cap = ({ points, y }: (typeof rings)[number], up: boolean) => {
    const centre = positions.length / 3
    positions.push(0, y, 0)
    uvs.push(0, 0)
    for (const [x, z] of points) {
      positions.push(x, y, z)
      uvs.push(x / tile, z / tile)
    }
    for (let i = 1; i < points.length; i++) {
      if (up) indices.push(centre, centre + i + 1, centre + i)
      else indices.push(centre, centre + i, centre + i + 1)
    }
  }
  cap(rings[0], false)
  cap(rings[rings.length - 1], true)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

/** A rounded rectangle to draw flat shapes with, around the origin. */
export function roundedRect(width: number, height: number, radius: number) {
  const [x, y] = [width / 2, height / 2]
  const r = Math.min(radius, x, y)
  const shape = new THREE.Shape()
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y)
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(x, y - r)
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  shape.lineTo(-x + r, y)
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(-x, -y + r)
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

/** A flat shape, with texture coordinates that run from 0 to 1 across its box. */
export function flat(shape: THREE.Shape, segments = 12) {
  const geometry = new THREE.ShapeGeometry(shape, segments)
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) - min.x) / (max.x - min.x), (uv.getY(i) - min.y) / (max.y - min.y))
  }
  return geometry
}
