import * as THREE from 'three'

import { PICTURE } from '../../hill-scene.constants'
import type { HillRole } from '../../hill-scene.types'
import { createFeltMaterial } from '../felt-material'
import { createInlayTexture } from '../inlay-texture'
import type { Paint } from '../paint'
import type { HillAsset } from '../types'

/** `[x, y]`, in picture units from the top left corner. */
export type Point = readonly [x: number, y: number]

export type HillShape = {
  name: string
  /** The outline against what is behind it, left to right. It is rounded, not followed exactly. */
  ridge: readonly Point[]
  /** 0 is the theme's hill colour, 1 its tint. */
  tint: number
  /** Pieces of another colour let into the slope, and seams without one. */
  inlay?: {
    role: HillRole
    shapes: readonly (readonly Point[])[]
    seams?: readonly (readonly Point[])[]
  }
  /** From where to where it is worth looking at, when it is shown alone. */
  span: readonly [from: number, to: number]
}

/** How far past the picture a hill goes: sideways for wide boxes, down for tall ones. */
const LEFT = -340
const RIGHT = PICTURE.width + 340
const FOOT = 900
const COLUMNS = 210
const ROWS = 56
/** The slopes catch the light as if they were this much steeper: plump, without new outlines. */
const PLUMP = 2
/** Units under the ridge at which only half of that is left: a hill is flatter at its foot. */
const FLATTEN = 190
/** Picture units over which the ridge is rounded. */
const ROUNDING = 11

/*
 * How far a slope has come forward, `drop` units under its ridge: it leaves the ridge level, turns
 * over within the first 60 units and then leans back like a cushion.
 */
const LEAN = 0.8
const TURN = 84
const SOFT = 90
const forward = (drop: number) => LEAN * drop + TURN * Math.sqrt(drop / (drop + SOFT))
const steepness = (drop: number) =>
  LEAN + (TURN * SOFT) / (2 * Math.sqrt(drop) * (drop + SOFT) ** 1.5)

/** Picture coordinates to scene coordinates: the origin in the middle, y up. */
export const toScene = ([x, y]: Point): Point => [x - PICTURE.width / 2, PICTURE.height / 2 - y]

/** The ridge as a function: straight lines between the points, blurred until no corner is left. */
function createRidge(points: readonly Point[]) {
  const step = 2
  const count = Math.ceil((RIGHT - LEFT) / step) + 1
  const straight = Array.from({ length: count }, (_, i) => {
    const x = LEFT + i * step
    const next = points.findIndex(([at]) => at > x)
    if (next === 0) return points[0][1]
    if (next < 0) return points[points.length - 1][1]
    const [a, b] = [points[next - 1], points[next]]
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
  })
  const reach = Math.ceil((ROUNDING * 3) / step)
  const weights = Array.from({ length: reach * 2 + 1 }, (_, i) =>
    Math.exp(-(((i - reach) * step) ** 2) / (2 * ROUNDING ** 2)),
  )
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  const table = straight.map(
    (_, i) =>
      weights.reduce(
        (sum, weight, k) =>
          sum + weight * straight[THREE.MathUtils.clamp(i + k - reach, 0, count - 1)],
        0,
      ) / total,
  )
  /** Height of the ridge at `x`, both in scene units. */
  return (x: number) => {
    const at = THREE.MathUtils.clamp((x + PICTURE.width / 2 - LEFT) / step, 0, table.length - 1.001)
    const low = Math.floor(at)
    return PICTURE.height / 2 - THREE.MathUtils.lerp(table[low], table[low + 1], at - low)
  }
}

export type HillObject = HillAsset & {
  /** How far forward the slope is at a point of the picture, and behind the ridge just 0. */
  depthAt: (x: number, y: number) => number
  /** Height of the ridge at `x`, both in scene units. */
  ridgeAt: (x: number) => number
  /** The highest point of the ridge, in scene units. */
  top: number
}

/** One layer of hills: a cushion of felt whose outline is the ridge. */
export function createHill(paint: Paint, shape: HillShape): HillObject {
  const ridge = createRidge(shape.ridge)
  const positions: number[] = []
  const normals: number[] = []
  const index: number[] = []
  const normal = new THREE.Vector3()
  const foot = PICTURE.height / 2 - FOOT
  let top = -Infinity

  for (let column = 0; column <= COLUMNS; column++) {
    const [x] = toScene([THREE.MathUtils.lerp(LEFT, RIGHT, column / COLUMNS), 0])
    const height = ridge(x)
    const slope = (ridge(x + 3) - ridge(x - 3)) / 6
    top = Math.max(top, height)
    for (let row = 0; row <= ROWS; row++) {
      // the rows are close together at the ridge, where the surface turns
      const drop = (height - foot) * (row / ROWS) ** 2.4
      positions.push(x, height - drop, forward(drop))
      if (row === 0) normal.set(-slope * PLUMP, 1, 0)
      else
        normal.set(
          (-slope * PLUMP * steepness(drop)) / (1 + (drop / FLATTEN) ** 2),
          steepness(drop),
          1,
        )
      normals.push(...normal.normalize().toArray())
      if (column < COLUMNS && row < ROWS) {
        const a = column * (ROWS + 1) + row
        const b = a + ROWS + 1
        index.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setIndex(index)

  const inlay = shape.inlay && {
    role: shape.inlay.role,
    shape: createInlayTexture(
      shape.inlay.shapes.map((points) => points.map(toScene)),
      shape.inlay.seams?.map((points) => points.map(toScene)),
    ),
  }
  const material = createFeltMaterial(paint, {
    role: 'hill',
    tint: { role: 'hillTint', share: shape.tint },
    fluff: 0.8,
    depth: 1,
    inlay,
  })
  const object = new THREE.Mesh(geometry, material)
  object.name = shape.name
  object.castShadow = true
  object.receiveShadow = true

  const [left, right] = shape.span.map((x) => x - PICTURE.width / 2)
  const heights = Array.from({ length: 41 }, (_, i) =>
    ridge(THREE.MathUtils.lerp(left, right, i / 40)),
  )
  return {
    object,
    top,
    ridgeAt: ridge,
    depthAt: (x, y) => forward(Math.max(0, ridge(x) - y)),
    frame: { left, right, top: Math.max(...heights), bottom: Math.min(...heights) - 20 },
    dispose: () => {
      geometry.dispose()
      material.dispose()
      inlay?.shape.texture.dispose()
    },
  }
}
