import * as THREE from 'three'

import type { RigPose } from '../motion/rig'
import type { PartName } from '../mushroom-buddy.constants'
import type { BuddyMaterials } from '../stage/materials'
import {
  armGeometry,
  HAT,
  HEAD,
  headGeometry,
  hatGeometry,
  HIP,
  legGeometry,
  SHOULDER,
  torsoGeometry,
} from './body'
import { createBill, createEye, createMouth, type Side } from './face'

const SIDES = [-1, 1] as const satisfies readonly Side[]
const NECK = 1.86
const rad = THREE.MathUtils.degToRad

/** Where each shape goes when the buddy is taken apart. */
const APART = {
  hat: [0, 1.05, 0],
  head: [0, 0.55, 0],
  eye: [0.12, 0.05, 0.75],
  bill: [0, -0.1, 0.95],
  torso: [0, 0, 0],
  arm: [0.6, 0, 0],
  leg: [0.16, -0.5, 0],
} as const satisfies Record<PartName, readonly [number, number, number]>

/** The shapes, joined so that a pose can move them. */
export function createBuddy(materials: BuddyMaterials) {
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const object = new THREE.Mesh(geometry, material)
    object.castShadow = true
    object.receiveShadow = true
    // the face changes shape, and its first bounds would go stale
    object.frustumCulled = false
    return object
  }
  const joint = (parent: THREE.Object3D, ...at: [number, number, number]) => {
    const group = new THREE.Group()
    group.position.set(...at)
    parent.add(group)
    return group
  }

  const root = new THREE.Group()
  const trunk = joint(root, 0, 0, 0)
  const neck = joint(trunk, 0, NECK, 0)

  const head = mesh(headGeometry(), materials.body)
  head.position.y = HEAD.y - NECK
  neck.add(head)

  const brim = joint(head, 0, HAT.y, HAT.z)
  const hat = mesh(hatGeometry(), materials.hat)
  brim.add(hat)

  const eyes = SIDES.map((side) => {
    const { geometry, shape } = createEye(side)
    const object = mesh(geometry, materials.eye)
    object.castShadow = false
    head.add(object)
    return { object, shape, side }
  })
  const bill = createBill()
  const mouth = createMouth()
  const billMesh = mesh(bill.geometry, materials.hat)
  const mouthMesh = mesh(mouth.geometry, materials.mouth)
  mouthMesh.castShadow = false
  billMesh.add(mouthMesh)
  head.add(billMesh)

  const torso = mesh(torsoGeometry(), materials.body)
  trunk.add(torso)

  const armShape = armGeometry()
  const legShape = legGeometry()
  const limbs = SIDES.map((side) => {
    const shoulder = joint(trunk, side * SHOULDER.x, SHOULDER.y, 0)
    const hip = joint(root, side * HIP.x, HIP.y, 0)
    const arm = mesh(armShape, materials.body)
    const leg = mesh(legShape, materials.body)
    shoulder.add(arm)
    hip.add(leg)
    return { side, shoulder, hip, arm, leg }
  })

  /** One of each shape, for its label. */
  const samples: Record<PartName, { object: THREE.Object3D; at: THREE.Vector3 }> = {
    hat: { object: hat, at: new THREE.Vector3(-0.9, 0.85, 0.4) },
    head: { object: head, at: new THREE.Vector3(0.98, -0.2, 0.62) },
    eye: { object: eyes[0].object, at: new THREE.Vector3(-0.45, 0.13, 1) },
    bill: { object: billMesh, at: new THREE.Vector3(0.28, -0.4, 1.15) },
    torso: { object: torso, at: new THREE.Vector3(0.45, 1.05, 0.5) },
    arm: { object: limbs[0].arm, at: new THREE.Vector3(0, -0.4, 0.15) },
    leg: { object: limbs[1].leg, at: new THREE.Vector3(0.15, -0.5, 0.3) },
  }

  let spread = 0
  const setApart = (amount: number) => {
    spread = amount
    const place = (object: THREE.Object3D, part: PartName, side: Side = 1) => {
      const [x, y, z] = APART[part]
      object.position.set(x * side, y, z).multiplyScalar(amount)
    }
    place(hat, 'hat')
    place(billMesh, 'bill')
    eyes.forEach(({ object, side }) => place(object, 'eye', side))
    limbs.forEach(({ arm, leg, side }) => {
      place(leg, 'leg', side)
      // the joint is turned, so the arm moves along the body and not along itself
      place(arm, 'arm', side)
      arm.position.applyQuaternion(arm.parent!.quaternion.clone().invert())
    })
    head.position.y = HEAD.y - NECK + APART.head[1] * amount
  }

  const setPose = ({ body, eyes: shapes, mouth: mouthShape, hat: swing }: RigPose) => {
    root.position.y = body.lift
    root.rotation.y = rad(body.yaw)
    root.scale.set(1 + body.squash / 2, 1 - body.squash, 1 + body.squash / 2)
    trunk.rotation.set(rad(body.lean), 0, rad(-body.roll))
    neck.rotation.set(rad(body.headPitch), rad(body.headYaw), rad(-body.headRoll), 'YXZ')
    brim.rotation.set(rad(HAT.tilt + swing.pitch), 0, rad(-swing.roll))

    limbs.forEach(({ side, shoulder, hip }) => {
      const [arm, front, leg] =
        side < 0
          ? [body.leftArm, body.leftArmFront, body.leftLeg]
          : [body.rightArm, body.rightArmFront, body.rightLeg]
      // the shoulder comes along, or a hand in front would sink into the body
      shoulder.position.z = (front / 90) * 0.38
      shoulder.rotation.set(rad(-front), 0, rad(side * arm))
      hip.rotation.x = rad(-leg)
    })
    eyes.forEach(({ shape }, i) => shape(shapes[i]))
    bill.shape(mouthShape)
    mouth.shape(mouthShape)
    if (spread > 0) setApart(spread)
  }

  return {
    root,
    setPose,
    setApart,
    /** A shape's label point, in the world. */
    anchor: (part: PartName, into: THREE.Vector3) =>
      samples[part].object.localToWorld(into.copy(samples[part].at)),
    dispose: () =>
      root.traverse((child) => child instanceof THREE.Mesh && child.geometry.dispose()),
  }
}
