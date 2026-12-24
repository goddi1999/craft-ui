import * as THREE from 'three'

type ArcSweep = {
  /** Radius of the arc the section travels along, in the XY plane around the origin. */
  radius: number
  /** Start and end of the arc in radians, counter-clockwise from +X. */
  from: number
  to: number
  /** Half the section's size towards and away from the centre, at 0 to 1 along the arc. */
  thickness: (along: number) => number
  /** Half the section's size along Z, at 0 to 1 along the arc. */
  halfWidth: (along: number) => number
  /** 2 is an ellipse; higher makes the section a rounder and rounder rectangle. @default 2 */
  squareness?: number
  /** Rings along the arc and points around each. */
  steps?: number
  around?: number
}

const curved = (value: number, power: number) => Math.sign(value) * Math.abs(value) ** power

/**
 * A band: a rounded section swept along an arc, with a size that may change on the way. The mesh
 * is a plain grid of quads, closed with a flat cap at each end.
 */
export function createArcSweep({
  radius,
  from,
  to,
  thickness,
  halfWidth,
  squareness = 2,
  steps = 48,
  around = 20,
}: ArcSweep) {
  const positions: number[] = []
  const indices: number[] = []
  const power = 2 / squareness

  const ring = (along: number) => {
    const angle = THREE.MathUtils.lerp(from, to, along)
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    for (let j = 0; j < around; j++) {
      const turn = (j / around) * Math.PI * 2
      const out = radius + curved(Math.cos(turn), power) * thickness(along)
      positions.push(out * cos, out * sin, curved(Math.sin(turn), power) * halfWidth(along))
    }
    return { cos, sin }
  }

  for (let i = 0; i <= steps; i++) ring(i / steps)
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * around + j
      const b = (i + 1) * around + j
      const c = (i + 1) * around + ((j + 1) % around)
      const d = i * around + ((j + 1) % around)
      indices.push(a, b, d, b, c, d)
    }
  }

  // the caps have points of their own, so that their edge stays sharp
  const cap = (along: number, outwards: boolean) => {
    const first = positions.length / 3
    const { cos, sin } = ring(along)
    const centre = positions.length / 3
    positions.push(radius * cos, radius * sin, 0)
    for (let j = 0; j < around; j++) {
      const [here, next] = [first + j, first + ((j + 1) % around)]
      indices.push(centre, ...(outwards ? [next, here] : [here, next]))
    }
  }
  cap(0, false)
  cap(1, true)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
