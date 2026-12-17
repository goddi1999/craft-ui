import * as THREE from 'three'

import { HIP, legTo, legToGround } from '../model/body'
import type { BuddyWalk } from '../mushroom-buddy.types'
import { BODY, type BodyPose } from './expressions'

/*
 * Walks on the spot. A loop is two steps, and starts as the left foot lands. The floor runs back
 * under the buddy as on a treadmill: a foot that stands slides back evenly and the root stays where
 * it is. Every walk is a function of its phase, 0 to 1, so any moment can be drawn on its own.
 */

type Gait = Exclude<BuddyWalk, 'none' | 'sit' | 'lie'>
type Rest = Extract<BuddyWalk, 'sit' | 'lie'>

type Walk = {
  /** Seconds for one loop. */
  period: number
  /** Share of the loop in which one foot stands. Under a half, both leave the ground in between. */
  ground: number
  /** How far in front of the hip a foot lands, and how far behind it leaves. */
  stride: readonly [front: number, back: number]
  /** While a leg comes forward: degrees it is thrown back first, then up in front, and how much shorter it gets. */
  swing: { back: number; front: number; tuck: number }
  /** Everything but the legs. */
  body: (phase: number) => Partial<BodyPose>
}

const TAU = Math.PI * 2
/** Share a leg gets longer by on its way through the air. */
const AIR_REACH = 0.1

/** Goes from 1 to -1 and back in a loop; `late` is how much of a loop it lags behind. */
const sway = (phase: number, late = 0) => Math.cos((phase - late) * TAU)
/** The same, but it whips through the middle and waits at both ends. */
const whip = (phase: number, late: number, sharp: number) =>
  Math.tanh(sway(phase, late) * sharp) / Math.tanh(sharp)

/** Key poses of one step: the foot lands, the body is lowest, the legs pass, the body is highest. */
type Keys = readonly [land: number, down: number, pass: number, up: number]

/** A smooth curve through the keys, the same for both steps of a loop. */
const through = (keys: Keys, phase: number) => {
  const at = THREE.MathUtils.euclideanModulo(phase * 2, 1) * 4
  const key = Math.floor(at)
  const u = at - key
  const [a, b, c, d] = [3, 0, 1, 2].map((offset) => keys[(key + offset) % 4])
  return b + (u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))) / 2
}

/** A run: the weight sinks in while a foot stands, then it flies. From -1, lowest, to 1, highest. */
const bound = (phase: number, ground: number) => {
  const step = THREE.MathUtils.euclideanModulo(phase * 2, 1)
  const stand = ground * 2
  if (step < stand) return -Math.sin((step / stand) * Math.PI)
  const fly = (step - stand) / (1 - stand)
  return 4 * fly * (1 - fly)
}

/** What the three runs share: the fall, the landing and the feet. */
const RUN = {
  period: 0.5,
  ground: 0.3,
  stride: [0.43, 0.47],
  swing: { back: 34, front: 16, tuck: 0.2 },
} as const

const runBody = (phase: number): Partial<BodyPose> => {
  const height = bound(phase, RUN.ground)
  // late by a frame or two: the soft body gives in after the foot has landed
  const weight = bound(phase - 0.03, RUN.ground)
  return {
    lift: height * (height < 0 ? 0.13 : 0.24),
    press: weight * (weight < 0 ? -0.12 : -0.07),
    roll: sway(phase, 0.28) * -4,
    yaw: sway(phase) * 8,
  }
}

const WALKS: Record<Gait, Walk> = {
  // proud: chest out, the knee thrown high, the head swinging from side to side
  strut: {
    period: 1.667,
    ground: 0.58,
    stride: [0.48, 0.43],
    swing: { back: 26, front: 62, tuck: 0.04 },
    body: (phase) => ({
      lift: through([-0.05, -0.13, 0.08, 0.19], phase),
      press: through([0.01, 0.08, -0.01, -0.05], phase),
      bend: -6 + through([5, 6, -3, -7], phase),
      roll: sway(phase, 0.27) * -5,
      yaw: sway(phase) * 7,
      twist: sway(phase, 0.03) * -15,
      headPitch: through([3, 12, -2, -9], phase - 0.03),
      headYaw: sway(phase, 0.1) * 24,
      headRoll: sway(phase, 0.33) * 6,
      leftArm: 22,
      rightArm: 22,
      leftArmFront: 24 - whip(phase, 0.03, 0.9) * 62,
      rightArmFront: 24 + whip(phase, 0.03, 0.9) * 62,
    }),
  },
  // carefree: leans back, looks up, and the arms wait at both ends before they swing through
  stroll: {
    period: 1.6,
    ground: 0.62,
    stride: [0.52, 0.45],
    swing: { back: 24, front: 16, tuck: 0.14 },
    body: (phase) => ({
      lift: through([-0.06, -0.14, 0.04, 0.09], phase),
      press: through([0.02, 0.07, 0, -0.04], phase),
      bend: -19 + through([4, 5, -1, -3], phase),
      roll: sway(phase, 0.28) * -11,
      yaw: sway(phase) * 6,
      twist: sway(phase, 0.04) * -12,
      headPitch: -6 + through([1, 9, 2, -5], phase - 0.05),
      headYaw: sway(phase, 0.06) * 7,
      headRoll: sway(phase, 0.36) * 13,
      leftArm: 42,
      rightArm: 42,
      leftArmFront: 26 - whip(phase, 0.05, 2.4) * 66,
      rightArmFront: 26 + whip(phase, 0.05, 2.4) * 66,
    }),
  },
  // in a hurry: leans in, and both arms pump
  run: {
    ...RUN,
    body: (phase) => ({
      ...runBody(phase),
      bend: 14,
      twist: sway(phase, 0.03) * -20,
      headPitch: -8 + bound(phase - 0.05, RUN.ground) * -4,
      headYaw: sway(phase, 0.04) * 11,
      headRoll: sway(phase, 0.35) * 3,
      leftArm: 30,
      rightArm: 30,
      leftArmFront: 26 - sway(phase, 0.03) * 74,
      rightArmFront: 26 + sway(phase, 0.03) * 74,
    }),
  },
  // overjoyed: both arms thrown up, each waving in its own time
  cheer: {
    ...RUN,
    body: (phase) => ({
      ...runBody(phase),
      bend: 5,
      roll: sway(phase, 0.28) * -7,
      twist: sway(phase, 0.03) * -8,
      headPitch: -12 + bound(phase - 0.06, RUN.ground) * -5,
      headRoll: sway(phase, 0.36) * 6,
      armReach: 0.4,
      leftArm: 120 + sway(phase * 2, 0.1) * 12,
      rightArm: 126 + sway(phase * 2, 0.42) * 12,
      // an arm that is up leans back when it goes to the front
      leftArmFront: 24 + sway(phase, 0.1) * 12,
      rightArmFront: 24 - sway(phase, 0.16) * 12,
    }),
  },
  // after something: the body far in front of the feet, both arms reaching for it
  chase: {
    ...RUN,
    swing: { back: 44, front: 10, tuck: 0.2 },
    body: (phase) => ({
      ...runBody(phase),
      bend: 35,
      twist: sway(phase, 0.03) * -8,
      headPitch: -29 + bound(phase - 0.05, RUN.ground) * -5,
      headRoll: sway(phase, 0.35) * 4,
      leftArm: 12,
      rightArm: 12,
      armReach: 0.32,
      leftArmFront: 122 + sway(phase, 0.06) * 14,
      rightArmFront: 122 - sway(phase, 0.12) * 14,
    }),
  },
}

/** Rises and falls softly between two moments, and is 0 outside of them. */
const bump = (at: number, from: number, to: number) =>
  at > from && at < to ? Math.sin(((at - from) / (to - from)) * Math.PI) ** 2 : 0

/**
 * One leg, `phase` after its own foot landed, with the hip at `hip` over the ground. The turning
 * body has carried the hip `carried` forward, which the foot must not follow.
 */
const legAt = (walk: Walk, phase: number, hip: number, carried: number) => {
  const { ground, swing } = walk
  const [front, back] = [walk.stride[0] - carried, walk.stride[1] + carried]
  const at = THREE.MathUtils.euclideanModulo(phase, 1)
  if (at < ground) {
    const { angle, length } = legTo(THREE.MathUtils.lerp(front, -back, at / ground), hip)
    return { angle: THREE.MathUtils.radToDeg(angle), reach: length - 1 }
  }

  const u = (at - ground) / (1 - ground)
  // it leaves and meets the floor at the speed the floor has there, so the foot does not scrape
  const floor = (-(front + back) / ground) * (1 - ground)
  const turn = (ahead: number) => {
    const { angle, length } = legTo(ahead, hip)
    return { angle, length, speed: ((legTo(ahead + 0.01, hip).angle - angle) / 0.01) * floor }
  }
  const [leave, meet] = [turn(-back), turn(front)]
  const angle =
    leave.angle * (2 * u ** 3 - 3 * u ** 2 + 1) +
    leave.speed * (u ** 3 - 2 * u ** 2 + u) +
    meet.angle * (3 * u ** 2 - 2 * u ** 3) +
    meet.speed * (u ** 3 - u ** 2) -
    THREE.MathUtils.degToRad(swing.back) * bump(u, 0, 0.62) +
    THREE.MathUtils.degToRad(swing.front) * bump(u, 0.34, 1)
  const high = Math.sin(u * Math.PI) ** 2
  const length =
    THREE.MathUtils.lerp(leave.length, meet.length, THREE.MathUtils.smoothstep(u, 0, 1)) +
    AIR_REACH * high
  return {
    angle: THREE.MathUtils.radToDeg(angle),
    reach: Math.min(legToGround(angle, hip), length) * (1 - swing.tuck * high) - 1,
  }
}

const poseAt = (walk: Walk, phase: number): BodyPose => {
  const body = { ...BODY, ...walk.body(phase) }
  const hip = HIP.y + body.lift
  const carried = HIP.x * Math.sin(THREE.MathUtils.degToRad(body.yaw))
  const left = legAt(walk, phase, hip, carried)
  const right = legAt(walk, phase + 0.5, hip, -carried)
  return {
    ...body,
    leftLeg: left.angle,
    leftReach: left.reach,
    rightLeg: right.angle,
    rightReach: right.reach,
  }
}

/** Ways of resting: the pose over one loop, stirring a little, with the legs placed by hand. */
const RESTS: Record<Rest, { period: number; pose: (phase: number) => BodyPose }> = {
  // on the floor, legs out in front, rocking a little and kicking a foot now and then
  sit: {
    period: 4,
    pose: (phase) => ({
      ...BODY,
      lift: -0.5,
      lean: -7,
      roll: sway(phase) * 3,
      headYaw: sway(phase, 0.25) * 9,
      leftArm: 36,
      rightArm: 36,
      leftArmFront: 22,
      rightArmFront: 22,
      leftLeg: 78 + Math.max(0, sway(phase * 2, 0.05)) * 10,
      rightLeg: 78 + Math.max(0, -sway(phase * 2, 0.3)) * 10,
      leftReach: -0.06,
      rightReach: -0.06,
    }),
  },
  // on its back with the hat for a pillow, looking up, feet in the air
  lie: {
    period: 5,
    pose: (phase) => ({
      ...BODY,
      pitch: -62,
      yaw: 55,
      lift: 0.3,
      headPitch: -10 + sway(phase) * 3,
      headYaw: sway(phase, 0.3) * 8,
      leftArm: 82,
      rightArm: 82,
      leftArmFront: -10,
      rightArmFront: -10,
      leftLeg: 24 + sway(phase * 2) * 7,
      rightLeg: 24 - sway(phase * 2, 0.1) * 7,
      leftReach: -0.08,
      rightReach: -0.08,
    }),
  },
}

const isRest = (walk: Gait | Rest): walk is Rest => walk in RESTS

export const walkOf = (walk: Gait | Rest) =>
  isRest(walk)
    ? RESTS[walk]
    : { period: WALKS[walk].period, pose: (phase: number) => poseAt(WALKS[walk], phase) }
