import * as THREE from 'three'

/** A point of the outline: its radius, its height, and from 0 to 1 how much of the slant it takes. */
export type SlantedPoint = readonly [radius: number, height: number, slant: number]

/**
 * A shape turned on a lathe around Y and then cut at a slant: every point is moved up or down by
 * how far it lies towards -Z, so that its top faces forwards. The outline runs up the outside
 * and, for a hollow shape, down the inside again. The mesh is a plain grid of quads.
 */
export function createSlantedLathe(outline: readonly SlantedPoint[], degrees: number, around = 40) {
  const rise = Math.tan(THREE.MathUtils.degToRad(degrees))
  const positions: number[] = []
  const indices: number[] = []

  outline.forEach(([radius, height, slant], i) => {
    for (let j = 0; j < around; j++) {
      const angle = (j / around) * Math.PI * 2
      const [x, z] = [radius * Math.cos(angle), radius * Math.sin(angle)]
      positions.push(x, height - z * rise * slant, z)
      if (i === outline.length - 1) continue
      const a = i * around + j
      const b = (i + 1) * around + j
      const c = (i + 1) * around + ((j + 1) % around)
      const d = i * around + ((j + 1) % around)
      indices.push(a, b, d, b, c, d)
    }
  })

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
