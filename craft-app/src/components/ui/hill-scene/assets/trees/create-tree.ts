import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { createFeltMaterial } from '../felt-material'
import type { Paint } from '../paint'
import type { HillAsset } from '../types'

/** `[radius, height]` from the foot of the tree up, in picture units. */
export type Profile = readonly (readonly [radius: number, height: number])[]

/** A profile turned round the trunk. Each entry of `lobes` is one closed, rounded piece. */
export const turnProfile = (profile: Profile, segments = 40) => {
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)))
  const points = curve.getPoints(profile.length * 5)
  // a spline can swing a hair past the axis at its ends
  for (const point of points) point.x = Math.max(0, point.x)
  return new THREE.LatheGeometry(points, segments)
}

/** How far the trunk goes on below the ground line, so that it never floats on a slope. */
const ROOT = 14
const TRUNK: Profile = [
  [0, -ROOT],
  [9.2, -ROOT],
  [7.6, -9],
  [6.6, 0],
  [6, 10],
  [5.4, 34],
]
/** The boughs that fork off under the crown: which way each leans, as an angle round the trunk. */
const BOUGHS = [0.25, Math.PI - 0.25, -Math.PI / 2]
const BOUGH = { length: 23, lean: 0.8, foot: 2.7, tip: 1.9 }

/** Trunk and boughs in one piece. `fork` is the height at which the boughs leave the trunk. */
function createWood(fork: number) {
  const boughs = BOUGHS.map((angle) =>
    new THREE.CylinderGeometry(BOUGH.tip, BOUGH.foot, BOUGH.length, 12)
      .translate(0, BOUGH.length / 2, 0)
      .rotateZ(-BOUGH.lean)
      .rotateY(-angle)
      .translate(0, fork, 0),
  )
  const trunk = turnProfile(TRUNK, 20)
  const wood = mergeGeometries([trunk, ...boughs])
  for (const part of [trunk, ...boughs]) part.dispose()
  return wood
}

type TreeOptions = {
  name: string
  crown: THREE.BufferGeometry
  /** Height of the crown's underside. */
  underside: number
  grain: number
  width: number
  height: number
}

/** A crown on a brown trunk. The origin is the foot, so that it grows and sways from there. */
export function createTree(
  paint: Paint,
  { name, crown, underside, grain, width, height }: TreeOptions,
): HillAsset {
  const bark = createFeltMaterial(paint, { role: 'trunk', grain: 0.8, fluff: 0.15 })
  const leaves = createFeltMaterial(paint, { role: 'crown', grain, fluff: 0.7 })
  const object = new THREE.Group()
  object.name = name
  const trunk = new THREE.Mesh(createWood(underside - 12), bark)
  trunk.name = `${name}-trunk`
  const top = new THREE.Mesh(crown, leaves)
  top.name = `${name}-crown`
  object.add(trunk, top)
  // the light comes in so low that a tree's shadow would fall on a hill two layers away; the crown
  // darkens its own trunk instead
  const wood = trunk.geometry.getAttribute('position')
  const shade = Float32Array.from(
    { length: wood.count },
    (_, i) => 0.4 * THREE.MathUtils.smoothstep(wood.getY(i), underside - 14, underside + 1),
  )
  trunk.geometry.setAttribute('occlusion', new THREE.BufferAttribute(shade, 1))
  return {
    object,
    frame: { left: -width / 2, right: width / 2, top: height, bottom: -ROOT },
    dispose: () => {
      trunk.geometry.dispose()
      crown.dispose()
      bark.dispose()
      leaves.dispose()
    },
  }
}
