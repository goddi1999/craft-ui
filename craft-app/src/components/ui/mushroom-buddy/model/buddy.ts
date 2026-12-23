import * as THREE from 'three'

import type { RigPose } from '../motion/rig'
import type { PartName } from '../mushroom-buddy.constants'
import type { BuddyMaterials } from '../stage/materials'
import { armGeometry, HEAD, HIP, legGeometry, SHOULDER, torsoGeometry } from './body'
import type { Side } from './face'
import { createHead, createPart, disposeShapes, SIDES } from './head'

const NECK = 1.86
/** Height of the middle of the body; lying down, it turns around this, not around the feet. */
const MIDDLE = 1.5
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
  const joint = (parent: THREE.Object3D, ...at: [number, number, number]) => {
    const group = new THREE.Group()
    group.position.set(...at)
    parent.add(group)
    return group
  }

  const root = new THREE.Group()
  const tilt = joint(root, 0, 0, 0)
  const waist = joint(tilt, 0, HIP.y, 0)
  const trunk = joint(waist, 0, -HIP.y, 0)
  const neck = joint(trunk, 0, NECK, 0)

  const { object: head, hat, bill, eyes, setFace } = createHead(materials)
  head.position.y = HEAD.y - NECK
  neck.add(head)

  const torso = createPart(torsoGeometry(), materials.body)
  trunk.add(torso)

  const armShape = armGeometry()
  const legShape = legGeometry()
  const limbs = SIDES.map((side) => {
    const shoulder = joint(trunk, side * SHOULDER.x, SHOULDER.y, 0)
    const hip = joint(tilt, side * HIP.x, HIP.y, 0)
    const arm = createPart(armShape, materials.body)
    const leg = createPart(legShape, materials.body)
    shoulder.add(arm)
    hip.add(leg)
    return { side, shoulder, hip, arm, leg }
  })

  /** One of each shape, for its label. */
  const samples: Record<PartName, { object: THREE.Object3D; at: THREE.Vector3 }> = {
    hat: { object: hat, at: new THREE.Vector3(-0.9, 0.85, 0.4) },
    head: { object: head, at: new THREE.Vector3(0.98, -0.2, 0.62) },
    eye: { object: eyes[0].object, at: new THREE.Vector3(-0.45, 0.13, 1) },
    bill: { object: bill, at: new THREE.Vector3(0.28, -0.4, 1.15) },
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
    place(bill, 'bill')
    eyes.forEach(({ object, side }) => place(object, 'eye', side))
    limbs.forEach(({ arm, leg, side }) => {
      place(leg, 'leg', side)
      // the joint is turned, so the arm moves along the body and not along itself
      place(arm, 'arm', side)
      arm.position.applyQuaternion(arm.parent!.quaternion.clone().invert())
    })
    head.position.y = HEAD.y - NECK + APART.head[1] * amount
  }

  /** A longer limb is a thinner one, so that it keeps its volume. */
  const stretch = (limb: THREE.Object3D, length: number) =>
    limb.scale.set(1 / Math.sqrt(length), length, 1 / Math.sqrt(length))

  const setPose = (pose: RigPose) => {
    const { body } = pose
    root.position.y = body.lift
    root.position.z = body.shift
    root.rotation.y = rad(body.yaw)
    tilt.rotation.x = rad(body.pitch)
    tilt.position.z = -MIDDLE * Math.sin(rad(body.pitch))
    root.scale.set(1 + body.squash / 2, 1 - body.squash, 1 + body.squash / 2)
    waist.rotation.set(rad(body.bend), rad(body.twist), 0)
    waist.scale.set(1 + body.press / 2, 1 - body.press, 1 + body.press / 2)
    trunk.rotation.set(rad(body.lean), 0, rad(-body.roll))
    neck.rotation.set(rad(body.headPitch), rad(body.headYaw), rad(-body.headRoll), 'YXZ')

    limbs.forEach(({ side, shoulder, hip }) => {
      const [arm, front, leg, reach] =
        side < 0
          ? [body.leftArm, body.leftArmFront, body.leftLeg, 1 + body.leftReach]
          : [body.rightArm, body.rightArmFront, body.rightLeg, 1 + body.rightReach]
      // the shoulder comes along, or a hand in front would sink into the body
      shoulder.position.z = (front / 90) * 0.38
      shoulder.rotation.set(rad(-front), 0, rad(side * arm))
      hip.rotation.x = rad(-leg)
      stretch(shoulder, 1 + body.armReach)
      stretch(hip, reach)
    })
    setFace(pose)
    if (spread > 0) setApart(spread)
  }

  return {
    root,
    setPose,
    setApart,
    /** A shape's label point, in the world. */
    anchor: (part: PartName, into: THREE.Vector3) =>
      samples[part].object.localToWorld(into.copy(samples[part].at)),
    dispose: () => disposeShapes(root),
  }
}
