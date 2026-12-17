import * as THREE from 'three'

import type { BuddyMaterials } from '../stage/materials'
import { headFront } from './body'
import type { Side } from './face'

/*
 * What leaves the face: the Zs of sleep and the tears of laughter, as in 3D emoji. All of it is
 * built here from shapes, so that nothing has to be loaded.
 */

/** The letter, 1 wide and 1 tall, with the stroke of a fat sans. */
const Z_OUTLINE = [
  [0, 1],
  [1, 1],
  [1, 0.72],
  [0.42, 0.28],
  [1, 0.28],
  [1, 0],
  [0, 0],
  [0, 0.28],
  [0.58, 0.72],
  [0, 0.72],
] as const

const Z_LETTERS = [
  { size: 0.3, late: 0 },
  { size: 0.42, late: 0.33 },
  { size: 0.56, late: 0.66 },
] as const
/** Seconds for one Z to rise and go; the three take turns. */
const Z_PERIOD = 3.6
/** Where the Zs start and end, by the head. */
const Z_FROM = new THREE.Vector3(1.5, 0.7, 0.6)
const Z_TO = new THREE.Vector3(2.5, 2.2, 0.3)

const TEAR_DROPS = [
  { late: 0, size: 0.24 },
  { late: 0.5, size: 0.18 },
] as const
const TEAR_PERIOD = 0.9
/** The outer corner of an eye, where a tear leaves. */
const TEAR_FROM = { x: 0.66, y: 0.12 } as const
/** Under the eye, where a tear waits. */
const POOL_AT = { x: 0.47, y: -0.2 } as const

const window = (phase: number, inFor: number, outFor: number) =>
  THREE.MathUtils.smoothstep(phase, 0, inFor) *
  (1 - THREE.MathUtils.smoothstep(phase, 1 - outFor, 1))

function zGeometry() {
  const shape = new THREE.Shape(Z_OUTLINE.map(([x, y]) => new THREE.Vector2(x - 0.5, y - 0.5)))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
    curveSegments: 1,
  })
  geometry.center()
  return geometry
}

/** A drop: round at the bottom, drawn to a point at the top, 1 tall. */
const teardropGeometry = () =>
  new THREE.LatheGeometry(
    [
      [0, -0.5],
      [0.2, -0.45],
      [0.3, -0.3],
      [0.29, -0.1],
      [0.2, 0.15],
      [0.08, 0.38],
      [0, 0.5],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    24,
  )

export function createExtras(materials: BuddyMaterials) {
  const object = new THREE.Group()
  /** The Zs rise straight up however the head lies, so they hang in the world, not on the head. */
  const air = new THREE.Group()
  object.add(air)
  const zShape = zGeometry()
  const dropShape = teardropGeometry()
  const part = (geometry: THREE.BufferGeometry) => {
    const mesh = new THREE.Mesh(geometry, materials.accent)
    mesh.castShadow = true
    mesh.visible = false
    object.add(mesh)
    return mesh
  }
  const zs = Z_LETTERS.map(() => part(zShape))
  zs.forEach((z) => air.add(z))
  const sides: readonly Side[] = [-1, 1]
  const tears = sides.flatMap((side) => TEAR_DROPS.map(() => ({ side, mesh: part(dropShape) })))
  const pools = sides.map((side) => ({ side, mesh: part(dropShape) }))

  const place = new THREE.Vector3()
  return {
    object,
    /** How much of each is shown, 0 to 1, at `seconds` into its movement. */
    set: (
      { zs: sleep, tears: laugh, pools: welling, seconds }: Extras,
      upright: THREE.Quaternion,
    ) => {
      air.quaternion.copy(upright)
      zs.forEach((z, i) => {
        const { size, late } = Z_LETTERS[i]
        const phase = THREE.MathUtils.euclideanModulo(seconds / Z_PERIOD + late, 1)
        const grow = window(phase, 0.2, 0.3) * sleep
        z.visible = grow > 0.001
        if (!z.visible) return
        place.lerpVectors(Z_FROM, Z_TO, phase)
        z.position.set(place.x + Math.sin(phase * Math.PI * 2) * 0.12, place.y, place.z)
        z.rotation.set(0, -0.3, Math.sin(phase * Math.PI * 3 + i) * 0.2)
        z.scale.setScalar(size * (0.6 + 0.4 * phase) * grow)
      })
      tears.forEach(({ side, mesh }, i) => {
        const { late, size } = TEAR_DROPS[i % TEAR_DROPS.length]
        const phase = THREE.MathUtils.euclideanModulo(seconds / TEAR_PERIOD + late, 1)
        const grow = window(phase, 0.15, 0.3) * laugh
        mesh.visible = grow > 0.001
        if (!mesh.visible) return
        // out to the side and up, then down, as something thrown; it skims the cheek
        const x = side * (TEAR_FROM.x + phase * 0.38)
        const y = TEAR_FROM.y + phase * 0.3 - phase * phase * 0.7
        mesh.position.set(x, y, headFront(Math.min(Math.abs(x), 0.95), y) + 0.04 + phase * 0.06)
        // the point trails the way it flies
        mesh.rotation.z = side * (-0.9 + phase * 1.4)
        mesh.scale.setScalar(size * grow)
      })
      pools.forEach(({ side, mesh }) => {
        mesh.visible = welling > 0.001
        if (!mesh.visible) return
        const x = side * POOL_AT.x
        mesh.position.set(x, POOL_AT.y, headFront(x, POOL_AT.y) + 0.03)
        mesh.rotation.z = Math.PI
        mesh.scale.set(0.3, 0.15 + Math.sin(seconds * 4) * 0.012, 0.22).multiplyScalar(welling)
      })
    },
    dispose: () => {
      zShape.dispose()
      dropShape.dispose()
    },
  }
}

/** How much of each extra is shown. `seconds` is time into the mood. */
export type Extras = { zs: number; tears: number; pools: number; seconds: number }
