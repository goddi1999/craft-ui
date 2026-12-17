import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/*
 * The Claude icon as blocks. He stands on y = 0 and faces +z. A leg is longer than what shows of
 * it: the rest is hidden in the body, so that the body can rise and fall over feet that stand.
 */
export const LEG = {
  width: 0.26,
  height: 0.36,
  depth: 0.42,
  hidden: 0.34,
  at: [-0.85, -0.36, 0.36, 0.85],
} as const
export const BODY = { width: 2.15, height: 1.34, depth: 1.2 } as const
export const ARM = { thickness: 0.27, length: 0.46, hidden: 0.14, y: LEG.height + 0.82 } as const
export const EYE = { x: 0.46, y: LEG.height + 0.86 } as const
export const FRONT = BODY.depth / 2

/** Size of a square of the blueprint grid. */
const CELL = 0.2

/** A box with soft edges. Its grid fits the box, so that the edges fall on lines. */
function block(width: number, height: number, depth: number, radius: number) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 4, radius)
  const { position } = geometry.attributes
  const size = [width, height, depth]
  const grid = new Float32Array(position.count * 2)
  const along = (axis: number, i: number) =>
    (position.getComponent(i, axis) / size[axis] + 0.5) * Math.round(size[axis] / CELL)
  // one group per side of the box: two for x, two for y, two for z
  geometry.groups.forEach(({ start, count }, side) => {
    const [u, v] = [
      [2, 1],
      [0, 2],
      [0, 1],
    ][Math.floor(side / 2)]
    for (let i = start; i < start + count; i++) grid.set([along(u, i), along(v, i)], i * 2)
  })
  geometry.clearGroups()
  geometry.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2))
  return geometry
}

export const bodyGeometry = () => block(BODY.width, BODY.height, BODY.depth, 0.045)

/** Reaches out to the right of its joint. */
export const armGeometry = () =>
  block(ARM.length + ARM.hidden, ARM.thickness, ARM.thickness, 0.035).translate(
    (ARM.length - ARM.hidden) / 2,
    0,
    0,
  )

/** Stands on its own origin. */
export const legGeometry = () =>
  block(LEG.width, LEG.height + LEG.hidden, LEG.depth, 0.03).translate(
    0,
    (LEG.height + LEG.hidden) / 2,
    0,
  )
