import * as THREE from 'three'

import { LENS_CUT } from '../vr-glasses.constants'

/** The right half of the front, traced from the product photo: pixels from the middle, down. */
const TRACE: readonly (readonly [number, number])[] = [
  [0, 258],
  [160, 261],
  [300, 271],
  [426, 294],
  [496, 330],
  [538, 385],
  [555, 450],
  [546, 520],
  [516, 580],
  [456, 640],
  [386, 685],
  [296, 712],
  [231, 717],
  [176, 705],
  [126, 670],
  [86, 615],
  [56, 555],
  [31, 510],
  [0, 493],
]
const PIXEL = 0.75 / 555
const MIDDLE = 488

/** Every point of the edge can be seen from here, so the front can be filled with rings. */
export const HEART = new THREE.Vector2(0, (MIDDLE - 400) * PIXEL)

/** The edge of the front as one closed line. */
export function frontOutline(count: number) {
  const right = TRACE.map(([x, y]) => new THREE.Vector3(x * PIXEL, (MIDDLE - y) * PIXEL, 0))
  const left = right
    .slice(1, -1)
    .reverse()
    .map(({ x, y }) => new THREE.Vector3(-x, y, 0))
  const line = new THREE.CatmullRomCurve3([...right, ...left], true, 'centripetal')
  return line
    .getSpacedPoints(count)
    .slice(0, count)
    .map(({ x, y }) => new THREE.Vector2(x, y))
}

const BEND = { x: 0.5, y: 0.35 }
/** How far the front falls back from its middle: it wraps around the face. */
export const sag = (x: number, y: number) => BEND.x * x * x + BEND.y * y * y
export const frontNormal = (x: number, y: number) =>
  new THREE.Vector3(2 * BEND.x * x, 2 * BEND.y * y, 1).normalize()

/** Edge of a lens with radius 1. `side` is 1 for the one at positive x. */
export function lensOutline(count: number, side: 1 | -1) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    const x = Math.cos(angle)
    const y = Math.sin(angle)
    const off = Math.acos(THREE.MathUtils.clamp(x * LENS_CUT.x + y * LENS_CUT.y, -1, 1))
    const radius = 1 - LENS_CUT.depth * Math.exp(-((off / LENS_CUT.width) ** 2))
    return new THREE.Vector2(x * radius * side, y * radius)
  })
}

/** Joins closed rings of the same number of points into one skin. */
export function skin(rings: readonly (readonly THREE.Vector3[])[]) {
  const count = rings[0].length
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      rings.flatMap((ring) => ring.flatMap(({ x, y, z }) => [x, y, z])),
      3,
    ),
  )
  const index: number[] = []
  for (let ring = 0; ring < rings.length - 1; ring++) {
    for (let at = 0; at < count; at++) {
      const a = ring * count + at
      const b = ring * count + ((at + 1) % count)
      index.push(a, b, a + count, b, b + count, a + count)
    }
  }
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
