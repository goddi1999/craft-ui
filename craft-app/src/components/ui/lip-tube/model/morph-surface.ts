import * as THREE from 'three'

type MorphSurface = {
  /** How many points one row has, and whether its last point joins the first. */
  across: number
  closed: boolean
  /** The points of the surface at rest, row by row, as x, y, z. */
  rest: number[]
  /** The same points in its other shapes, by the name a clip calls them with. */
  shapes: Record<string, number[]>
}

/**
 * A soft surface as a grid of quads, with every other shape it can take as a morph target.
 * `lines` are its rows and seams and carry the same targets, so that the mesh drawn on the
 * surface changes shape with it.
 */
export function createMorphSurface({ across, closed, rest, shapes }: MorphSurface) {
  const rows = rest.length / 3 / across
  const indices: number[] = []
  const seams: number[] = []
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * across + j
      const b = a + across
      const joined = closed || j < across - 1
      const d = i * across + ((j + 1) % across)
      if (joined) seams.push(a, d)
      if (i === rows - 1) continue
      seams.push(a, b)
      if (joined) indices.push(a, b, d, b, d + across, d)
    }
  }

  const build = (points: number[]) => {
    const made = new THREE.BufferGeometry()
    made.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    made.setIndex(indices)
    made.computeVertexNormals()
    return made
  }
  const geometry = build(rest)
  const targets = Object.entries(shapes).map(([name, points]) => {
    const made = build(points)
    const position = made.getAttribute('position')
    const normal = made.getAttribute('normal')
    position.name = normal.name = name
    return { position, normal }
  })
  geometry.morphAttributes.position = targets.map(({ position }) => position)
  geometry.morphAttributes.normal = targets.map(({ normal }) => normal)

  // the same points, joined along every row and every seam instead of into triangles
  const lines = new THREE.BufferGeometry()
  lines.setAttribute('position', geometry.getAttribute('position'))
  lines.setIndex(seams)
  lines.morphAttributes.position = geometry.morphAttributes.position

  return { geometry, lines }
}
