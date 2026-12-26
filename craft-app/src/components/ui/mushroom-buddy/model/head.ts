import * as THREE from 'three'

import type { RigPose } from '../motion/rig'
import type { PopPose } from '../motion/shock-take'
import type { BuddyMaterials } from '../stage/materials'
import { HAT, headGeometry, hatGeometry } from './body'
import { createExtras } from './extras'
import { createBill, createEye, createMouth, type Side } from './face'
import { createPopEyes } from './pop-eyes'

const rad = THREE.MathUtils.degToRad
const turned = new THREE.Quaternion()
export const SIDES = [-1, 1] as const satisfies readonly Side[]

export function createPart(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const object = new THREE.Mesh(geometry, material)
  object.castShadow = true
  object.receiveShadow = true
  // the face changes shape, and its first bounds would go stale
  object.frustumCulled = false
  return object
}

export const disposeShapes = (root: THREE.Object3D) =>
  root.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) child.geometry.dispose()
  })

/** The head with its face and hat, around its own middle. */
export function createHead(materials: BuddyMaterials, hatDetail?: { coarse: boolean }) {
  const object = createPart(headGeometry(), materials.body)

  const brim = new THREE.Group()
  brim.position.set(0, HAT.y, HAT.z)
  const hat = createPart(hatGeometry(hatDetail), materials.hat)
  const fuzz = materials.fuzzOn(hat.geometry)
  hat.add(fuzz)
  brim.add(hat)
  object.add(brim)

  const eyes = SIDES.map((side) => {
    const { geometry, shape } = createEye(side)
    const eye = createPart(geometry, materials.eye)
    eye.castShadow = false
    object.add(eye)
    return { object: eye, shape, side }
  })
  const billShape = createBill()
  const mouthShape = createMouth()
  const bill = createPart(billShape.geometry, materials.bill)
  const mouth = createPart(mouthShape.geometry, materials.mouth)
  mouth.castShadow = false
  bill.add(mouth)
  object.add(bill)
  const extras = createExtras(materials)
  object.add(extras.object)
  const popEyes = createPopEyes(materials, SIDES)
  object.add(popEyes.object)

  return {
    object,
    hat,
    fuzz,
    bill,
    mouth,
    eyes,
    setFace: (pose: Pick<RigPose, 'eyes' | 'mouth' | 'hat' | 'extras'> & { pop?: PopPose }) => {
      brim.rotation.set(rad(HAT.tilt + pose.hat.pitch), 0, rad(-pose.hat.roll))
      // in a shock take the hat leaves the head and the eyes come out on stalks
      brim.position.y = HAT.y + (pose.pop?.hatLift ?? 0)
      popEyes.set(pose.pop)
      eyes.forEach(({ shape }, i) => shape(pose.eyes[i]))
      billShape.shape(pose.mouth)
      mouthShape.shape(pose.mouth)
      // what hangs in the air around the head keeps the world's up
      object.updateWorldMatrix(true, false)
      extras.set(pose.extras, object.getWorldQuaternion(turned).invert())
    },
    dispose: () => {
      disposeShapes(object)
      extras.dispose()
    },
  }
}
