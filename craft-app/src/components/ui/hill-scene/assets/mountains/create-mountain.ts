import * as THREE from 'three'

import { createFeltMaterial } from '../felt-material'
import { createInlayTexture } from '../inlay-texture'
import type { Paint } from '../paint'
import type { HillAsset } from '../types'

type Point = readonly [x: number, y: number]

type MountainShape = {
  name: string
  width: number
  depth: number
  /** The outline from the front, left to right, y up from the ground. */
  ridge: readonly Point[]
  /** The band over the front, as a closed outline seen from there. */
  band: readonly Point[]
}

const COLUMNS = 120
const ROWS = 64
/** How round the top is across: 1 would be a tent, more is a dome. */
const DOME = 2.3
/** How much the footprint draws in at the waist. */
const WAIST = 0.07
/** The pockets in the base: middle and size, as shares of the width and the depth. */
const POCKETS = [
  { x: 0, z: 0, width: 0.4, depth: 0.27 },
  { x: 0, z: -0.37, width: 0.12, depth: 0.13 },
  { x: 0, z: 0.37, width: 0.12, depth: 0.13 },
] as const
const POCKET_HEIGHT = 9

/** Sets the same shade on every point: 0 is none. */
const shade = (geometry: THREE.BufferGeometry, dark: number) => {
  const count = geometry.getAttribute('position').count
  geometry.setAttribute(
    'occlusion',
    new THREE.BufferAttribute(new Float32Array(count).fill(dark), 1),
  )
  return geometry
}

/** A whole hill with a flat base, to be seen from every side. The origin is on the ground. */
export function createMountain(
  paint: Paint,
  { name, width, depth, ridge, band }: MountainShape,
): HillAsset {
  const outline = new THREE.SplineCurve(ridge.map(([x, y]) => new THREE.Vector2(x, y)))
  /** Half the depth of the footprint at `along`, which goes from -1 to 1. */
  const reach = (along: number) =>
    (depth / 2) *
    Math.sqrt(1 - along ** 4) *
    (1 - WAIST * Math.exp(-(((along - 0.15) / 0.25) ** 2)))

  // --- the felt over the top ---
  const positions: number[] = []
  const index: number[] = []
  const front: THREE.Vector2[] = []
  const back: THREE.Vector2[] = []
  for (let column = 0; column <= COLUMNS; column++) {
    // the columns are close together at both ends, where the footprint turns
    const at = (1 - Math.cos((column / COLUMNS) * Math.PI)) / 2
    const { x, y } = outline.getPointAt(at)
    const half = reach(THREE.MathUtils.clamp((x / width) * 2, -1, 1))
    front.push(new THREE.Vector2(x, -half))
    back.push(new THREE.Vector2(x, half))
    for (let row = 0; row <= ROWS; row++) {
      const across = (row / ROWS) * 2 - 1
      positions.push(x, Math.max(0, y) * (1 - Math.abs(across) ** DOME), across * half)
      if (column < COLUMNS && row < ROWS) {
        const a = column * (ROWS + 1) + row
        const b = a + ROWS + 1
        index.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
  }
  const slope = new THREE.BufferGeometry()
  slope.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  slope.setIndex(index)
  slope.computeVertexNormals()
  shade(slope, 0)

  // --- the base, with its pockets ---
  const footprint = new THREE.Shape([...front, ...back.reverse()])
  const pockets = POCKETS.map((pocket) => {
    const [w, d] = [pocket.width * width, pocket.depth * depth]
    const [x, z] = [pocket.x * width, pocket.z * depth]
    // clockwise, as holes are
    footprint.holes.push(
      new THREE.Path([
        new THREE.Vector2(x - w / 2, -z - d / 2),
        new THREE.Vector2(x - w / 2, -z + d / 2),
        new THREE.Vector2(x + w / 2, -z + d / 2),
        new THREE.Vector2(x + w / 2, -z - d / 2),
      ]),
    )
    return shade(
      new THREE.BoxGeometry(w, POCKET_HEIGHT, d).translate(x, POCKET_HEIGHT / 2, z),
      0.25,
    )
  })
  const floor = shade(new THREE.ShapeGeometry(footprint).rotateX(-Math.PI / 2), 0)

  const inlay = createInlayTexture([band])
  const felt = createFeltMaterial(paint, {
    role: 'hill',
    fluff: 0.5,
    depth: 0.8,
    solid: true,
    inlay: { role: 'band', shape: inlay },
  })
  const cream = createFeltMaterial(paint, { role: 'band', solid: true, grain: 0.5, fluff: 0 })
  // the base and the inside of its pockets are seen from below, which is the back of these faces
  cream.side = THREE.BackSide
  const object = new THREE.Group()
  object.name = name
  const parts = [slope, floor, ...pockets]
  for (const part of parts) object.add(new THREE.Mesh(part, part === slope ? felt : cream))

  return {
    object,
    frame: {
      left: -width / 2,
      right: width / 2,
      top: Math.max(...ridge.map(([, y]) => y)),
      bottom: 0,
    },
    dispose: () => {
      for (const part of parts) part.dispose()
      felt.dispose()
      cream.dispose()
      inlay.texture.dispose()
    },
  }
}
