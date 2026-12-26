import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import type { Paint } from '../paint'
import { createTree, turnProfile, type Profile } from './create-tree'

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

/** Two smooth cushions, one on the other. */
export function createSmoothTree(paint: Paint) {
  const crown = mergeGeometries([turnProfile(LOWER), turnProfile(UPPER)])
  // darker in the fold between the two
  const position = crown.getAttribute('position')
  const occlusion = Float32Array.from({ length: position.count }, (_, i) => {
    const away = Math.abs(position.getY(i) - NECK)
    return 0.42 * Math.exp(-(away * away) / 5)
  })
  crown.setAttribute('occlusion', new THREE.BufferAttribute(occlusion, 1))
  return createTree(paint, {
    name: 'tree-smooth',
    crown,
    underside: 13,
    grain: 0.55,
    width: 61,
    height: 63,
  })
}
