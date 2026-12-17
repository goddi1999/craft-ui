import * as THREE from 'three'

import type { PartName } from '../claude-buddy.constants'
import type { RigPose } from '../motion/rig'
import type { ClaudeMaterials } from '../stage/materials'
import { createEye, type Side } from './eye'
import { ARM, armGeometry, BODY, bodyGeometry, LEG, legGeometry } from './shapes'

const rad = THREE.MathUtils.degToRad
const SIDES = [-1, 1] as const satisfies readonly Side[]

/** Where each shape goes when he is taken apart. */
const APART = {
  body: [0, 0.5, 0],
  eye: [0, 0, 0.5],
  arm: [0.4, 0, 0],
  leg: [0, 0, 0],
} as const satisfies Record<PartName, readonly [number, number, number]>

function createPart(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const object = new THREE.Mesh(geometry, material)
  object.castShadow = object.receiveShadow = true
  // the eyes change shape, and their first bounds would go stale
  object.frustumCulled = false
  return object
}

/** The shapes, joined so that a pose can move them. */
export function createClaude(materials: ClaudeMaterials) {
  const root = new THREE.Group()
  /** Everything above the legs, turning around the middle of its underside. */
  const trunk = new THREE.Group()
  trunk.position.y = LEG.height
  root.add(trunk)
  const place = new THREE.Group()
  place.position.y = -LEG.height
  trunk.add(place)

  const body = createPart(bodyGeometry(), materials.body)
  body.position.y = LEG.height + BODY.height / 2
  place.add(body)

  const eyes = SIDES.map((side) => {
    const { geometry, shape } = createEye(side)
    const object = createPart(geometry, materials.eye)
    object.castShadow = false
    place.add(object)
    return { object, shape }
  })

  const armShape = armGeometry()
  const arms = SIDES.map((side) => {
    const shoulder = new THREE.Group()
    shoulder.rotation.order = 'YZX'
    // the left arm is the right one, turned around
    const arm = createPart(armShape, materials.body)
    arm.rotation.y = side < 0 ? Math.PI : 0
    shoulder.add(arm)
    place.add(shoulder)
    return { side, shoulder, arm }
  })

  const legShape = legGeometry()
  const legs = LEG.at.map((x) => {
    const leg = createPart(legShape, materials.body)
    leg.position.x = x
    root.add(leg)
    return leg
  })

  /** One of each shape, for its label. */
  const samples: Record<PartName, { object: THREE.Object3D; at: THREE.Vector3 }> = {
    eye: { object: eyes[0].object, at: new THREE.Vector3(-0.46, 1.3, 0.62) },
    arm: { object: arms[0].arm, at: new THREE.Vector3(0.3, 0, -0.14) },
    body: { object: body, at: new THREE.Vector3(0.85, 0.35, 0.6) },
    leg: { object: legs[3], at: new THREE.Vector3(0.05, 0.16, 0.25) },
  }

  let spread = 0

  const setPose = ({ body: pose, eyes: shapes }: RigPose) => {
    root.position.y = pose.lift
    root.rotation.y = rad(pose.yaw)
    root.scale.set(1 + pose.squash / 2, 1 - pose.squash, 1 + pose.squash / 2)
    trunk.rotation.set(rad(pose.lean), rad(pose.twist), rad(-pose.roll))
    trunk.scale.set(1 + pose.press / 2, 1 - pose.press, 1 + pose.press / 2)
    trunk.position.y = LEG.height + APART.body[1] * spread

    arms.forEach(({ side, shoulder }) => {
      const [up, front] =
        side < 0 ? [pose.leftArm, pose.leftArmFront] : [pose.rightArm, pose.rightArmFront]
      const [a, f] = [rad(up), rad(front)]
      // an arm that lies against the body moves out by half its thickness, or it would sink in
      const clear = (ARM.thickness / 2) * Math.max(Math.abs(Math.sin(a)), Math.abs(Math.sin(f)))
      shoulder.position.set(
        side * (BODY.width / 2 + clear + APART.arm[0] * spread),
        ARM.y,
        Math.sin(f) * 0.36,
      )
      shoulder.rotation.set(0, -side * f, side * a)
      shoulder.scale.x = 1 + pose.armReach
    })

    legs.forEach((leg, i) => {
      // neighbours take turns, as with the legs of a beetle
      const [ahead, raise] =
        i % 2 === 0 ? [pose.evenAhead, pose.evenRaise] : [pose.oddAhead, pose.oddRaise]
      const tap = i === 3 ? pose.tap : 0
      leg.position.y = raise + tap
      leg.position.z = ahead
      leg.rotation.x = -ahead * Math.max(raise, 0) * 2 - tap * 1.6
    })

    eyes.forEach(({ object, shape }, i) => {
      shape(shapes[i])
      object.position.z = APART.eye[2] * spread
    })
  }

  return {
    root,
    setPose,
    /** Moves the shapes apart with the next pose. */
    setApart: (amount: number) => {
      spread = amount
    },
    /** A shape's label point, in the world. */
    anchor: (part: PartName, into: THREE.Vector3) =>
      samples[part].object.localToWorld(into.copy(samples[part].at)),
    dispose: () =>
      root.traverse((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose()
      }),
  }
}
