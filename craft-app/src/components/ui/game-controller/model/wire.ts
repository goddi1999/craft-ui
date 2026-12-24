import * as THREE from 'three'

const DIGITS = 1e4

/**
 * The mesh as a modeller sees it: the edges of its quads, without the diagonal that splits each
 * quad into two triangles. A triangle's diagonal is its clearly longest side; points that lie in
 * the same place count as one, so seams do not show twice.
 */
export function createQuadLines(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute('position')
  const index = geometry.getIndex()
  const count = index ? index.count : position.count
  const at = (i: number) => (index ? index.getX(i) : i)

  const ids = new Map<string, number>()
  const points: THREE.Vector3[] = []
  const idOf = (vertex: number) => {
    const point = new THREE.Vector3().fromBufferAttribute(position, vertex)
    const key = `${Math.round(point.x * DIGITS)},${Math.round(point.y * DIGITS)},${Math.round(point.z * DIGITS)}`
    let id = ids.get(key)
    if (id === undefined) {
      id = points.length
      ids.set(key, id)
      points.push(point)
    }
    return id
  }

  const edges = new Map<string, { a: number; b: number; diagonal: boolean }>()
  for (let i = 0; i < count; i += 3) {
    const corners = [idOf(at(i)), idOf(at(i + 1)), idOf(at(i + 2))]
    const sides = corners
      .map((a, k) => ({ a, b: corners[(k + 1) % 3] }))
      .filter(({ a, b }) => a !== b)
      .map((side) => ({ ...side, length: points[side.a].distanceTo(points[side.b]) }))
    if (sides.length < 3) continue
    const [longest, second] = [...sides].sort((x, y) => y.length - x.length)
    for (const side of sides) {
      const key = side.a < side.b ? `${side.a}-${side.b}` : `${side.b}-${side.a}`
      const diagonal = side === longest && longest.length > second.length * 1.04
      const known = edges.get(key)
      if (known) known.diagonal ||= diagonal
      else edges.set(key, { a: side.a, b: side.b, diagonal })
    }
  }

  const lines: number[] = []
  for (const { a, b, diagonal } of edges.values()) {
    if (diagonal) continue
    lines.push(...points[a].toArray(), ...points[b].toArray())
  }
  const wire = new THREE.BufferGeometry()
  wire.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3))
  return wire
}
