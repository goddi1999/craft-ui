import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { createRandom } from '../random'

type BranchOptions = {
  /** Where the trunk ends below the crown, and where the crown ends. */
  from: number
  to: number
  /** The widest radius of the crown: no branch may show through it. */
  radius: number
  seed: number
}

const UP = new THREE.Vector3(0, 1, 0)

/** One tapering piece of wood from `start` along `heading`. */
function createLimb(start: THREE.Vector3, heading: THREE.Vector3, foot: number, tip: number) {
  const length = heading.length()
  return new THREE.CylinderGeometry(tip, foot, length, 7)
    .translate(0, length / 2, 0)
    .applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(UP, heading.clone().divideScalar(length)),
    )
    .translate(start.x, start.y, start.z)
}

/** What the leaves hide: a trunk that goes on to the top, seven boughs and their twigs. */
export function createBranches({ from, to, radius, seed }: BranchOptions) {
  const random = createRandom(seed)
  const tall = to - from
  const parts = [
    createLimb(new THREE.Vector3(0, from - 4, 0), new THREE.Vector3(0, tall * 0.8, 0), 4.6, 1),
  ]
  const count = 7
  for (let i = 0; i < count; i++) {
    const share = i / (count - 1)
    // each a good third of a turn further round, like the leaves on a stalk
    const angle = i * 2.4 + random() * 0.4
    const reach = radius * (0.74 - 0.42 * share) * (0.88 + random() * 0.2)
    const start = new THREE.Vector3(0, from + tall * (0.04 + 0.56 * share), 0)
    const heading = new THREE.Vector3(
      Math.sin(angle) * reach,
      tall * (0.2 + random() * 0.06),
      Math.cos(angle) * reach,
    )
    parts.push(createLimb(start, heading, 2.5 - share, 0.75))
    for (const [at, turn] of [
      [0.5, 0.8],
      [0.72, -0.75],
    ] as const) {
      const twig = heading
        .clone()
        .multiplyScalar(0.42)
        .applyAxisAngle(UP, turn)
        .add(new THREE.Vector3(0, tall * 0.08, 0))
      parts.push(createLimb(start.clone().addScaledVector(heading, at), twig, 1.15, 0.45))
    }
  }
  const branches = mergeGeometries(parts)
  for (const part of parts) part.dispose()
  return branches
}
