import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import type { Paint } from '../paint'
import { createRandom } from '../random'
import { createTree, turnProfile, type Profile } from './create-tree'
import { markBody, markTufts, type Tuft } from './tufts'

/** The height at which the two cushions touch. */
const NECK = 37

const LOWER: Profile = [
  [0, 13],
  [14, 13],
  [24, 14.6],
  [29.6, 19.5],
  [30.4, 25],
  [28, 31.5],
  [22, 36.4],
  [12, 39],
  [0, 40],
]
const UPPER: Profile = [
  [0, 35.6],
  [12, 35.8],
  [20, 36.8],
  [23.6, 40.6],
  [23.4, 47],
  [19.6, 55],
  [12, 60.6],
  [5, 62.4],
  [0, 62.6],
]

/** Radius of one tuft under the cushions, and about how far apart they are. */
const TUFT = 3.1
const GAP = 6.2

/** Tufts just under the cushions. They only show once those give way, when the tree sheds. */
function createTufts() {
  const random = createRandom(29)
  const tufts: Tuft[] = []
  for (const lobe of [LOWER, UPPER]) {
    const curve = new THREE.SplineCurve(lobe.map(([x, y]) => new THREE.Vector2(x, y)))
    const rows = Math.round(curve.getLength() / GAP)
    for (let row = 0; row <= rows; row++) {
      const { x, y } = curve.getPointAt(row / rows)
      const radius = Math.max(0, x - TUFT - 1)
      const count = Math.max(1, Math.round((radius * Math.PI * 2) / GAP))
      for (let i = 0; i < count; i++) {
        const angle = ((i + random() * 0.7) / count) * Math.PI * 2
        tufts.push({
          x: Math.sin(angle) * radius,
          y: THREE.MathUtils.clamp(y, lobe[0][1] + TUFT + 1, lobe[lobe.length - 1][1] - TUFT - 1),
          z: Math.cos(angle) * radius,
          order: 0.02 + random() * 0.88,
        })
      }
    }
  }
  const ball = new THREE.IcosahedronGeometry(TUFT, 1)
  const geometry = mergeGeometries(tufts.map(({ x, y, z }) => ball.clone().translate(x, y, z)))
  const points = ball.getAttribute('position').count
  geometry.setAttribute(
    'occlusion',
    new THREE.BufferAttribute(new Float32Array(tufts.length * points), 1),
  )
  markTufts(geometry, tufts, points)
  ball.dispose()
  return { geometry, tufts }
}

/** Two smooth cushions, one on the other. */
export function createSmoothTree(paint: Paint) {
  const cushions = mergeGeometries([turnProfile(LOWER), turnProfile(UPPER)])
  // darker in the fold between the two
  const position = cushions.getAttribute('position')
  const occlusion = Float32Array.from({ length: position.count }, (_, i) => {
    const away = Math.abs(position.getY(i) - NECK)
    return 0.42 * Math.exp(-(away * away) / 5)
  })
  cushions.setAttribute('occlusion', new THREE.BufferAttribute(occlusion, 1))
  markBody(cushions, NECK)
  const { geometry, tufts } = createTufts()
  // the cushions are turned and have an index, the balls have none
  const crown = mergeGeometries([cushions.toNonIndexed(), geometry])
  return createTree(paint, {
    name: 'tree-smooth',
    crown,
    tufts,
    underside: 13,
    grain: 0.55,
    width: 61,
    height: 63,
  })
}
