import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import type { Paint } from '../paint'
import { createRandom } from '../random'
import { createTree, turnProfile, type Profile } from './create-tree'
import { markBody, markTufts, type Tuft } from './tufts'

const CROWN: Profile = [
  [0, 20],
  [16, 20],
  [28, 20.6],
  [35.4, 24],
  [38.4, 31],
  [37.6, 40],
  [33.6, 49],
  [27.4, 56],
  [24, 60.6],
  [24.2, 65],
  [23.6, 71],
  [19.6, 79.5],
  [12.6, 85.8],
  [5, 88.4],
  [0, 88.7],
]
const NECK = 60
/** Radius of one bobble, how far apart they sit, how uneven both are and how many sides each has. */
const BOBBLE = 2.6
const GAP = 3.5
const UNEVEN = 0.62
const SIDES = 7

/**
 * Two lobes covered in uneven bobbles, like curly wool or sponge foam. Every bobble is a small dome of its own, so the
 * outline is bumpy too. They are one geometry, which all trees of this kind share.
 */
export function createKnitTree(paint: Paint) {
  const curve = new THREE.SplineCurve(CROWN.map(([x, y]) => new THREE.Vector2(x, y)))
  const random = createRandom(3)
  /** A little more or less than 0, by at most `UNEVEN` / 2. */
  const stray = () => (random() - 0.5) * UNEVEN
  const positions: number[] = []
  const normals: number[] = []
  const occlusion: number[] = []
  const index: number[] = []
  const tufts: Tuft[] = []
  // its own numbers, so that the bobbles stay where they always were
  const chance = createRandom(17)

  const outward = new THREE.Vector3()
  const along = new THREE.Vector3()
  const across = new THREE.Vector3()
  const middle = new THREE.Vector3()
  const direction = new THREE.Vector3()

  const addBobble = (size: number, fold: number) => {
    tufts.push({ x: middle.x, y: middle.y, z: middle.z, order: 0.02 + chance() * 0.88 })
    const first = positions.length / 3
    const push = (angle: number, lift: number, dark: number) => {
      const wide = Math.sqrt(1 - lift * lift)
      direction
        .copy(outward)
        .multiplyScalar(lift)
        .addScaledVector(along, Math.cos(angle) * wide)
        .addScaledVector(across, Math.sin(angle) * wide)
      positions.push(
        middle.x + direction.x * size,
        middle.y + direction.y * size,
        middle.z + direction.z * size,
      )
      normals.push(direction.x, direction.y, direction.z)
      occlusion.push(1 - (1 - dark) * (1 - fold))
    }
    // the tip is worn a little lighter
    push(0, 1, -0.18)
    for (let side = 0; side < SIDES; side++) push((side / SIDES) * Math.PI * 2, 0.62, 0.02)
    // the rim goes under the surface, so that the domes close it without gaps
    for (let side = 0; side < SIDES; side++) push((side / SIDES) * Math.PI * 2, -0.25, 0.5)
    for (let side = 0; side < SIDES; side++) {
      const next = (side + 1) % SIDES
      const [a, b] = [first + 1 + side, first + 1 + next]
      const [c, d] = [a + SIDES, b + SIDES]
      index.push(first, b, a, a, b, c, b, d, c)
    }
  }

  const rows = Math.round(curve.getLength() / (GAP * 0.87))
  for (let row = 0; row <= rows; row++) {
    const at = row / rows
    const { x: radius, y: height } = curve.getPointAt(at)
    const tangent = curve.getTangentAt(at)
    const count = Math.max(1, Math.round((Math.max(0, radius) * Math.PI * 2) / GAP))
    const away = height - NECK
    const fold = 0.3 * Math.exp(-(away * away) / 14)
    for (let i = 0; i < count; i++) {
      // every other row is shifted by half a stitch
      const angle = ((i + (row % 2) / 2 + stray()) / count) * Math.PI * 2
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
      outward.set(tangent.y * sin, -tangent.x, tangent.y * cos).normalize()
      across.set(cos, 0, -sin)
      along.crossVectors(outward, across)
      middle.set(Math.max(0, radius) * sin, height, Math.max(0, radius) * cos)
      middle.addScaledVector(along, stray() * GAP).addScaledVector(outward, stray())
      addBobble(BOBBLE * (1 + stray() * 0.75), fold)
    }
  }

  const bobbles = new THREE.BufferGeometry()
  bobbles.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  bobbles.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  bobbles.setAttribute('occlusion', new THREE.Float32BufferAttribute(occlusion, 1))
  bobbles.setIndex(index)
  markTufts(bobbles, tufts, 1 + SIDES * 2)
  // a dark body just under them, for the places where uneven bobbles leave a gap
  const body = turnProfile(CROWN, 28)
  body.deleteAttribute('uv')
  const deep = new Float32Array(body.getAttribute('position').count).fill(0.5)
  body.setAttribute('occlusion', new THREE.BufferAttribute(deep, 1))
  markBody(body, 50)
  const crown = mergeGeometries([bobbles, body])
  bobbles.dispose()
  body.dispose()
  return createTree(paint, {
    name: 'tree-knit',
    crown,
    tufts,
    underside: 20,
    grain: 0.4,
    width: 80,
    height: 90,
  })
}
