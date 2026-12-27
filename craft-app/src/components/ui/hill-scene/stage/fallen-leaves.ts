import * as THREE from 'three'

import type { HillObject, Paint } from '../assets'
import { createRandom } from '../assets/random'
import type { Tuft } from '../assets/trees/tufts'
import { FLUTTER_TIME, leafFall } from './motion'

/** Leaves per tree that can be seen on their way: a few stand for all of them. */
const COUNT = 38
const LENGTH = 6.4
/** Seconds in which a leaf on the ground goes once its tree is green again. */
const FADE = 0.45

type Leaf = {
  from: THREE.Vector3
  to: THREE.Vector3
  order: number
  seconds: number
  phase: number
  size: number
  /** When it let go, on the tree's own clock; null while it is still up there. */
  released: number | null
  /** When it began to fade. */
  gone: number | null
}

/** A leaf bent along its middle, with a point at each end. */
export function createLeafShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -LENGTH / 2)
  shape.quadraticCurveTo(LENGTH * 0.42, 0, 0, LENGTH / 2)
  shape.quadraticCurveTo(-LENGTH * 0.42, 0, 0, -LENGTH / 2)
  const geometry = new THREE.ShapeGeometry(shape, 5)
  const position = geometry.getAttribute('position')
  for (let i = 0; i < position.count; i++) position.setZ(i, Math.abs(position.getX(i)) * 0.5)
  geometry.computeVertexNormals()
  return geometry
}

export function createLeafMaterial(paint: Paint) {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide })
  material.color = paint.colors.crown
  return material
}

type FallenLeavesOptions = {
  geometry: THREE.BufferGeometry
  material: THREE.Material
  tufts: readonly Tuft[]
  hill: HillObject
  /** The foot of the tree, in the hill's own space. */
  foot: THREE.Vector3
  scale: number
  seed: number
}

/** The leaves of one tree on their way down. They lie in the space of the hill it stands on. */
export function createFallenLeaves(options: FallenLeavesOptions) {
  const { geometry, material, tufts, hill, foot, scale, seed } = options
  const random = createRandom(seed)
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT)
  mesh.frustumCulled = false
  mesh.visible = false
  const tone = new THREE.Color()
  const leaves: Leaf[] = Array.from({ length: COUNT }, (_, index) => {
    const tuft = tufts[Math.floor(random() * tufts.length)]
    const from = new THREE.Vector3(tuft.x, tuft.y, tuft.z).multiplyScalar(scale).add(foot)
    const x = from.x + (random() - 0.5) * 34 * scale
    // around the foot: a tree on the slope stands far below the ridge
    const y = Math.min(hill.ridgeAt(x), foot.y + 8) - 1.5 - random() ** 1.6 * 17
    const to = new THREE.Vector3(x, y, hill.depthAt(x, y) + 2.2)
    // some paler, some browner than the crown
    const light = 0.72 + random() * 0.5
    mesh.setColorAt(index, tone.setRGB(light, light * (0.84 + random() * 0.16), light * 0.8))
    return {
      from,
      to,
      order: tuft.order,
      seconds: Math.min(FLUTTER_TIME, 0.55 + (from.y - to.y) / (62 + random() * 26)),
      phase: random() * Math.PI * 2,
      size: (0.8 + random() * 0.5) * Math.sqrt(scale),
      released: null,
      gone: null,
    }
  })

  const matrix = new THREE.Matrix4()
  const place = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const size = new THREE.Vector3()

  /** `amount` is how much foliage the tree has at `clock`; `wind` blows the leaves to the right. */
  const update = (clock: number, amount: number, wind: number) => {
    let any = false
    leaves.forEach((leaf, index) => {
      if (leaf.released === null && amount < leaf.order) {
        leaf.released = clock
        leaf.gone = null
      } else if (leaf.released !== null && leaf.gone === null && amount > leaf.order + 0.08) {
        leaf.gone = clock
      }
      if (leaf.gone !== null && clock - leaf.gone > FADE) leaf.released = null
      if (leaf.released === null) {
        mesh.setMatrixAt(index, matrix.makeScale(0, 0, 0))
        return
      }
      any = true
      const pose = leafFall(clock - leaf.released, leaf.seconds, leaf.phase)
      place.lerpVectors(leaf.from, leaf.to, pose.down)
      place.x += pose.swing + wind * 16 * Math.sin(Math.PI * pose.down)
      // in front of the slope all the way, or the hill would swallow it
      place.z = Math.max(place.z, hill.depthAt(place.x, place.y) + 2.2)
      turn.setFromEuler(euler.set(-0.35 - 0.6 * pose.flat, pose.roll * 0.7, pose.roll))
      const left = leaf.gone === null ? 1 : 1 - (clock - leaf.gone) / FADE
      mesh.setMatrixAt(index, matrix.compose(place, turn, size.setScalar(leaf.size * left)))
    })
    mesh.visible = any
    mesh.instanceMatrix.needsUpdate = true
  }

  return {
    mesh,
    update,
    /** Every leaf that is off lies on the ground at once, as in a picture without movement. */
    settle: (clock: number, amount: number) => {
      for (const leaf of leaves) {
        leaf.released = amount < leaf.order ? clock - FLUTTER_TIME * 2 : null
        leaf.gone = null
      }
      update(clock, amount, 0)
    },
    dispose: () => mesh.dispose(),
  }
}
export type FallenLeaves = ReturnType<typeof createFallenLeaves>
