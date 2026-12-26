import * as THREE from 'three'

import { createMorphSurface } from './morph-surface'

/*
 * One stroke of gloss on the ground, from its dollop at the origin towards +X. The same function
 * draws it at every stage of the stroke, so the gloss is laid down where the tip has been.
 */
export const SMEAR = {
  length: 1.42,
  /** Half its width and its height at the dollop. */
  width: 0.27,
  height: 0.1,
  /** Share of the stroke that is there before the tip sets off: one round drop. */
  start: 0.14,
} as const

const ALONG = 84
const ACROSS = 45
const STEPS = 12

/** Its targets by how far the stroke has come. The last one is the smear at rest, not a target. */
export const SMEAR_SHAPES = [
  ...Array.from({ length: STEPS - 1 }, (_, index) => `stroke${index}`),
  null,
]

/** The line the tip follows on the ground, at `share` of the whole stroke. It bends away. */
export const strokeAt = (share: number, into = new THREE.Vector3()) =>
  into.set(share * SMEAR.length, 0, 0.05 * Math.sin(share * 3) - 0.34 * share ** 1.9)

const { lerp, smoothstep } = THREE.MathUtils
/** A round end: 0 at the edge, 1 from `reach` inwards. */
const rounded = (inside: number, reach: number) =>
  Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, Math.max(0, inside) / reach)) ** 2))
/** Uneven from one side to the other, always the same: hairs of gloss that run out early or late. */
const uneven = (side: number) =>
  0.5 + 0.32 * Math.sin(side * 4.7 + 0.6) + 0.18 * Math.sin(side * 9.3 + 2.1)

function smearPoints(drawn: number) {
  const points: number[] = []
  const centre = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  // a short stroke is a small drop, and only a finished one has a ragged end
  const grown = lerp(0.62, 1, smoothstep(drawn, SMEAR.start, 0.5))
  const ragged = smoothstep(drawn, 0.55, 1)
  const head = Math.min(0.17, drawn / 2)
  const front = Math.min(lerp(0.09, 0.05, ragged), drawn / 2)

  for (let i = 0; i <= ALONG; i++) {
    // more rows at both round ends, where the outline turns quickly
    const row = 0.5 - 0.5 * Math.cos((i / ALONG) * Math.PI)
    for (let j = 0; j < ACROSS; j++) {
      const side = Math.cos((j / (ACROSS - 1)) * Math.PI)
      const end = drawn * (1 - 0.15 * ragged * uneven(side))
      const at = row * end
      strokeAt(at, centre)
      strokeAt(at + 0.01, ahead)
        .sub(centre)
        .normalize()

      const closing = rounded(at, head) * rounded(end - at, front)
      // widest in the dollop, a waist after it, then as wide as the tip
      const width =
        SMEAR.width *
        grown *
        (lerp(1, 0.62, smoothstep(at, 0.12, 0.5)) + 0.07 * smoothstep(at, 0.6, 1))
      const across = side * width * closing

      const thick = lerp(1, 0.2, smoothstep(at, 0.08, 0.95) ** 0.7)
      const dome = (1 - side * side) ** 0.55
      // the tip ploughs a furrow and pushes the gloss up beside it
      const furrow = 1 - 0.42 * smoothstep(at, 0.14, 0.45) * Math.exp(-(((side - 0.12) / 0.4) ** 2))
      const hairs = 1 + 0.5 * smoothstep(at, 0.3, 0.9) * (uneven(side * 1.7 + 0.4) - 0.5)
      const height = SMEAR.height * grown * thick * dome * furrow * hairs * closing

      points.push(centre.x - ahead.z * across, height, centre.z + ahead.x * across)
    }
  }
  return points
}

export function createSmear() {
  const shapes = SMEAR_SHAPES.flatMap((name, index) =>
    name ? [[name, smearPoints(lerp(SMEAR.start, 1, index / (STEPS - 1)))] as const] : [],
  )
  return createMorphSurface({
    across: ACROSS,
    closed: false,
    rest: smearPoints(1),
    shapes: Object.fromEntries(shapes),
  })
}
