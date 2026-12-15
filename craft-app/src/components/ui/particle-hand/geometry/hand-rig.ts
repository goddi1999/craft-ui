import { MathUtils, Matrix4, Vector3 } from 'three'

/**
 * The skeleton of a right hand, in centimetres. At rest the fingers point up (+y),
 * the back of the hand faces the viewer (+z) and the thumb is on the left (-x).
 */

export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'] as const
export type Finger = (typeof FINGERS)[number]

export type FingerRig = {
  base: Vector3
  direction: Vector3
  /** Lengths of the three bones, from the knuckle out. */
  lengths: readonly [number, number, number]
  /** Radius at the base, the two joints and the tip. */
  radii: readonly [number, number, number, number]
}

/** Angle of each resting finger from vertical. Wide, so the surfaces do not fuse. */
const REST_ANGLE = { index: 9, middle: 1, ring: -7, pinky: -16 } as const
/** The same angle with the fingers held side by side. */
const CLOSED_ANGLE = { index: 2, middle: 0, ring: -2, pinky: -5 } as const

const radians = MathUtils.degToRad

const upright = (degrees: number) =>
  new Vector3(-Math.sin(radians(degrees)), Math.cos(radians(degrees)), 0)

export const FINGER_RIGS: Record<Finger, FingerRig> = {
  thumb: {
    base: new Vector3(-2.1, 1.9, -0.9),
    direction: new Vector3(-0.74, 0.65, -0.18).normalize(),
    lengths: [4.2, 3.2, 2.5],
    radii: [1.5, 1.2, 1.1, 0.88],
  },
  index: {
    base: new Vector3(-2.95, 9.3, 0.1),
    direction: upright(REST_ANGLE.index),
    lengths: [4.5, 2.7, 2.1],
    radii: [1.04, 0.98, 0.9, 0.77],
  },
  middle: {
    base: new Vector3(-0.75, 9.7, 0.3),
    direction: upright(REST_ANGLE.middle),
    lengths: [5, 3.1, 2.2],
    radii: [1.06, 1, 0.92, 0.79],
  },
  ring: {
    base: new Vector3(1.4, 9.2, 0.15),
    direction: upright(REST_ANGLE.ring),
    lengths: [4.6, 2.9, 2.2],
    radii: [1, 0.95, 0.88, 0.75],
  },
  pinky: {
    base: new Vector3(3.3, 8.1, -0.2),
    direction: upright(REST_ANGLE.pinky),
    lengths: [3.5, 2.1, 1.9],
    radii: [0.88, 0.83, 0.77, 0.66],
  },
}

export const FOREARM_BONE = 0
export const PALM_BONE = 1
export const BONE_COUNT = 2 + FINGERS.length * 3
export const boneOf = (finger: number, joint: number) => 2 + finger * 3 + joint

/** All angles in degrees. */
export type HandPose = {
  /** Towards the palm, and towards the thumb. */
  wrist: readonly [bend: number, tilt: number]
  thumb: readonly [swing: number, adduct: number, base: number, middle: number, tip: number]
  index: FingerPose
  middle: FingerPose
  ring: FingerPose
  pinky: FingerPose
}
type FingerPose = readonly [knuckle: number, middle: number, tip: number, spread: number]

/** The pose as one list of angles, so it can be eased value by value. */
export const flattenPose = (pose: HandPose): number[] => [
  ...pose.wrist,
  ...pose.thumb,
  ...pose.index,
  ...pose.middle,
  ...pose.ring,
  ...pose.pinky,
]

const THUMB_ANGLES = 2
const FINGER_ANGLES = 7

/** Where the thumb folds to: across the palm. */
const THUMB_FOLD = new Vector3(0.72, 0.35, -0.6)
const BACK = new Vector3(0, 0, 1)

/** A bone's frame: y runs along it, and turning it about -x folds it to the palm. */
function restFrame(finger: Finger) {
  const { base, direction } = FINGER_RIGS[finger]
  const away = finger === 'thumb' ? THUMB_FOLD.clone().negate() : BACK.clone()
  const back = away.addScaledVector(direction, -away.dot(direction)).normalize()
  const side = new Vector3().crossVectors(direction, back)
  return new Matrix4().makeBasis(side, direction, back).setPosition(base)
}

const REST = FINGERS.map(restFrame)
const REST_INVERSE = FINGERS.flatMap((finger, f) => {
  const [first, second] = FINGER_RIGS[finger].lengths
  return [0, first, first + second].map((along) =>
    REST[f]
      .clone()
      .multiply(new Matrix4().makeTranslation(0, along, 0))
      .invert(),
  )
})

const step = new Matrix4()
const bend = (degrees: number) => step.makeRotationX(-radians(degrees))

const TIPS = FINGERS.length
export const INDEX_TIP = 1
/** Joints reported by `solvePose`: five tips, five middles, five bases, wrist, forearm. */
export const JOINT_COUNT = TIPS * 3 + 2

/**
 * Turns angles into one matrix per bone, ready for the vertex shader, and writes the
 * joint positions so the caller can frame the hand.
 */
export function solvePose(angles: ArrayLike<number>, bones: Matrix4[], joints: Vector3[]) {
  bones[PALM_BONE].identity()
  bones[FOREARM_BONE].makeRotationX(radians(angles[0]))
  bones[FOREARM_BONE].premultiply(step.makeRotationZ(radians(angles[1])))

  FINGERS.forEach((finger, f) => {
    const { base, lengths, radii } = FINGER_RIGS[finger]
    const frame = new Matrix4()
    let folds: readonly number[]

    if (finger === 'thumb') {
      const at = THUMB_ANGLES
      frame
        .makeTranslation(base)
        .multiply(step.makeRotationY(-radians(angles[at])))
        .multiply(step.makeRotationZ(-radians(angles[at + 1])))
        .multiply(step.makeTranslation(-base.x, -base.y, -base.z))
        .multiply(REST[f])
      folds = [angles[at + 2], angles[at + 3], angles[at + 4]]
    } else {
      const at = FINGER_ANGLES + (f - 1) * 4
      const outward = finger === 'index' || finger === 'middle' ? 1 : -1
      const angle = CLOSED_ANGLE[finger] + outward * angles[at + 3] - REST_ANGLE[finger]
      frame.copy(REST[f]).multiply(step.makeRotationZ(radians(angle)))
      folds = [angles[at], angles[at + 1], angles[at + 2]]
    }

    joints[TIPS * 2 + f].setFromMatrixPosition(frame)
    for (let j = 0; j < 3; j++) {
      frame.multiply(bend(folds[j]))
      bones[boneOf(f, j)].multiplyMatrices(frame, REST_INVERSE[f * 3 + j])
      frame.multiply(step.makeTranslation(0, lengths[j], 0))
      if (j === 0) joints[TIPS + f].setFromMatrixPosition(frame)
    }
    joints[f].set(0, radii[3], 0).applyMatrix4(frame)
  })

  joints[TIPS * 3].set(0, 0, 0)
  joints[TIPS * 3 + 1].set(0, -8, 0).applyMatrix4(bones[FOREARM_BONE])
}
