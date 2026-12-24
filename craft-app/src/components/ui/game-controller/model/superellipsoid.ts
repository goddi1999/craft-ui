import * as THREE from 'three'

type SuperellipsoidOptions = {
  /** Half the size along X, Y and Z. */
  radius: readonly [number, number, number]
  /** 1 is an ellipsoid; towards 0 it turns into a box with soft edges. */
  round: number
  /** Quads from one end to the other along X, and around it. */
  along?: number
  around?: number
}

/** `|value|` to a power, with the sign kept. */
const signed = (value: number, power: number) => Math.sign(value) * Math.abs(value) ** power

/**
 * A pebble: every point (x, y, z) on it has |x/a|^p + |y/b|^p + |z/c|^p = 1, with p = 2 / round.
 * Built as a grid of quads that closes in a point at both ends of X, so the mesh stays readable.
 */
export function createSuperellipsoid({
  radius: [a, b, c],
  round,
  along = 28,
  around = 40,
}: SuperellipsoidOptions) {
  const positions: number[] = []
  const normals: number[] = []
  const indices: number[] = []
  const normal = new THREE.Vector3()
  // equal steps of the angle would crowd the points on the flat sides and leave the corners bare:
  // this picks the angle whose point lies in the wanted direction, so the quads stay even
  const even = (direction: number) => {
    const angle = Math.atan2(
      signed(Math.sin(direction), 1 / round),
      signed(Math.cos(direction), 1 / round),
    )
    return [Math.sin(angle), Math.cos(angle)] as const
  }

  for (let i = 0; i <= along; i++) {
    const [sinV, cosV] = even((i / along - 0.5) * Math.PI)
    for (let j = 0; j <= around; j++) {
      const [sinU, cosU] = even((j / around) * Math.PI * 2)
      positions.push(
        a * signed(sinV, round),
        b * signed(cosV, round) * signed(cosU, round),
        c * signed(cosV, round) * signed(sinU, round),
      )
      // the gradient of the equation above: it points straight out of the surface
      normal
        .set(
          signed(sinV, 2 - round) / a,
          (signed(cosV, 2 - round) * signed(cosU, 2 - round)) / b,
          (signed(cosV, 2 - round) * signed(sinU, 2 - round)) / c,
        )
        .normalize()
      normals.push(normal.x, normal.y, normal.z)
    }
  }
  const row = around + 1
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < around; j++) {
      const here = i * row + j
      const next = here + row
      indices.push(here, here + 1, next, here + 1, next + 1, next)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setIndex(indices)
  return geometry
}

/** How far the front of such a pebble is from its middle, at a place (x, y) on its face. */
export function frontOf([a, b, c]: readonly [number, number, number], round: number) {
  const power = 2 / round
  return (x: number, y: number) =>
    c * Math.max(0, 1 - Math.abs(x / a) ** power - Math.abs(y / b) ** power) ** (1 / power)
}
