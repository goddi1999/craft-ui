import * as THREE from 'three'

import { EYE, FRONT } from './shapes'

/** -1 is the left of the picture, 1 the right. */
export type Side = -1 | 1

/** An eye is a slot, cut by two lids. Lids run from 1, the top of the eye, to -1, the bottom. */
export type EyeShape = {
  width: number
  height: number
  /** How far it has moved from its place, to the right and up. */
  x: number
  y: number
  lid: number
  /** Slope of the upper lid; more than 0 lowers the inner end. */
  lidTilt: number
  lower: number
  /** How far the lower lid arches up, as in a smiling eye. */
  smile: number
}

const COLUMNS = 40
const ROWS = 8
const RISE = 0.022
/** Thickness of a shut eye, which stays visible as a line. */
const LINE = 0.075
/** How square the slot is: 2 would be an ellipse. */
const SQUARE = 9

const slot = (x: number) => (1 - Math.abs(x) ** SQUARE) ** (1 / SQUARE)

/** A patch on the front of the body. `shape` lays its points again, without new geometry. */
export function createEye(side: Side) {
  const across = COLUMNS + 1
  const count = across * (ROWS + 1)
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
  const grid = new Float32Array(count * 2)
  const index: number[] = []
  for (let row = 0; row <= ROWS; row++) {
    for (let column = 0; column <= COLUMNS; column++) {
      const i = row * across + column
      grid.set([(column / COLUMNS) * 2, (row / ROWS) * 4], i * 2)
      if (row === ROWS || column === COLUMNS) continue
      index.push(i, i + across, i + 1, i + 1, i + across, i + across + 1)
    }
  }
  geometry.setAttribute('position', position)
  geometry.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2))
  geometry.setIndex(index)

  const shape = ({ width, height, x, y, lid, lidTilt, lower, smile }: EyeShape) => {
    const [halfWidth, halfHeight] = [width / 2, height / 2]
    const shut = 1 - THREE.MathUtils.clamp(((lid - lower) * halfHeight) / (2 * LINE), 0, 1)
    for (let column = 0; column <= COLUMNS; column++) {
      // steps bunch up at both ends, which keeps the corners round
      const u = -Math.cos((column / COLUMNS) * Math.PI)
      const round = slot(u)
      const edge = round * halfHeight
      const arch = lower * halfHeight + smile * (1 - u ** 2)
      const lidAt = lid * halfHeight + lidTilt * u * halfWidth * side
      const line = (LINE / 2) * round
      const openBottom = Math.min(Math.max(-edge, arch), edge)
      const openTop = Math.max(Math.min(edge, lidAt), openBottom)
      const bottom = THREE.MathUtils.lerp(openBottom, arch - line, shut)
      const top = THREE.MathUtils.lerp(openTop, arch + line, shut)
      for (let row = 0; row <= ROWS; row++) {
        const v = row / ROWS
        const dome = (1 - (v * 2 - 1) ** 8) * (1 - u ** 8)
        position.setXYZ(
          row * across + column,
          side * EYE.x + x + u * halfWidth,
          EYE.y + y + top + (bottom - top) * v,
          FRONT + 0.004 + dome * RISE,
        )
      }
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return { geometry, shape }
}
