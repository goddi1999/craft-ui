import { MathUtils } from 'three'

import type { ClaudeWalk } from '../claude-buddy.types'
import { BODY, type BodyPose } from './expressions'

/*
 * Walks on the spot. A loop is two steps, and starts as the even legs land. The floor runs back
 * under him as on a treadmill: a foot that stands slides back evenly, and one in the air goes
 * forward. Every walk is a function of its phase, 0 to 1, so any moment can be drawn on its own.
 */

type Gait = Exclude<ClaudeWalk, 'none'>

type Walk = {
  /** Seconds for one loop. */
  period: number
  /** Share of the loop in which a foot stands. Under a half, all leave the ground in between. */
  ground: number
  /** How far in front of its place a foot lands; it leaves as far behind. */
  stride: number
  /** How high a foot is lifted on its way forward. */
  step: number
  /** Everything but the legs. */
  body: (phase: number) => Partial<BodyPose>
}

const TAU = Math.PI * 2

/** Goes from 1 to -1 and back in a loop; `late` is how much of a loop it lags behind. */
const sway = (phase: number, late = 0) => Math.cos((phase - late) * TAU)
/** Goes from -1, just after a landing, to 1 in the middle of a step. Twice in a loop. */
const bob = (phase: number, late = 0.06) => -Math.cos((phase - late) * TAU * 2)

/** A run: the weight sinks in while a foot stands, then he flies. From -1, lowest, to 1, highest. */
const bound = (phase: number, ground: number) => {
  const step = MathUtils.euclideanModulo(phase * 2, 1)
  const stand = ground * 2
  if (step < stand) return -Math.sin((step / stand) * Math.PI)
  const fly = (step - stand) / (1 - stand)
  return 4 * fly * (1 - fly)
}

/** What the three runs share: the fall, the landing and the feet. */
const RUN = { period: 0.46, ground: 0.32, stride: 0.21, step: 0.17 } as const

const runBody = (phase: number): Partial<BodyPose> => {
  const height = bound(phase, RUN.ground)
  // late by a frame or two: the soft body gives in after the foot has landed
  const weight = bound(phase - 0.03, RUN.ground)
  return {
    lift: height * (height < 0 ? 0.06 : 0.16),
    press: weight * (weight < 0 ? -0.1 : -0.06),
    roll: sway(phase, 0.28) * -3,
  }
}

const WALKS: Record<Gait, Walk> = {
  // proud: chest out, feet lifted high, the arms swinging wide
  strut: {
    period: 1.3,
    ground: 0.56,
    stride: 0.21,
    step: 0.22,
    body: (phase) => ({
      lift: bob(phase) * 0.07,
      press: bob(phase, 0.1) * -0.05,
      lean: -5 + bob(phase) * -3,
      roll: sway(phase, 0.27) * -6,
      twist: sway(phase, 0.03) * -6,
      leftArm: 10 + sway(phase * 2, 0.1) * 8,
      rightArm: 10 + sway(phase * 2, 0.1) * 8,
      leftArmFront: 8 - sway(phase, 0.03) * 46,
      rightArmFront: 8 + sway(phase, 0.03) * 46,
    }),
  },
  // carefree: leans back and rocks from side to side
  stroll: {
    period: 1.7,
    ground: 0.62,
    stride: 0.2,
    step: 0.11,
    body: (phase) => ({
      lift: bob(phase) * 0.035,
      press: bob(phase, 0.1) * -0.035,
      lean: -5,
      roll: sway(phase, 0.28) * -9,
      twist: sway(phase, 0.04) * -4,
      leftArm: -8 + sway(phase, 0.36) * 18,
      rightArm: -8 - sway(phase, 0.36) * 18,
      leftArmFront: sway(phase, 0.06) * -20,
      rightArmFront: sway(phase, 0.06) * 20,
    }),
  },
  // in a hurry: leans in, and both arms pump
  run: {
    ...RUN,
    body: (phase) => ({
      ...runBody(phase),
      lean: 8,
      twist: sway(phase, 0.03) * -6,
      leftArm: -6,
      rightArm: -6,
      leftArmFront: 14 - sway(phase, 0.03) * 56,
      rightArmFront: 14 + sway(phase, 0.03) * 56,
    }),
  },
  // overjoyed: both arms thrown up, each waving in its own time
  cheer: {
    ...RUN,
    body: (phase) => ({
      ...runBody(phase),
      lean: -5,
      roll: sway(phase, 0.28) * -6,
      twist: sway(phase, 0.03) * -5,
      armReach: 0.35,
      leftArm: 58 + sway(phase * 2, 0.1) * 16,
      rightArm: 58 + sway(phase * 2, 0.42) * 16,
    }),
  },
  // after something: the body far in front of the feet, both arms reaching for it
  chase: {
    ...RUN,
    body: (phase) => ({
      ...runBody(phase),
      lean: 13,
      twist: sway(phase, 0.03) * -5,
      armReach: 0.7,
      leftArm: 14 + sway(phase, 0.06) * 12,
      rightArm: 14 - sway(phase, 0.12) * 12,
      leftArmFront: 84,
      rightArmFront: 84,
    }),
  },
}

/** One foot, `phase` after it landed. */
const footAt = ({ ground, stride, step }: Walk, phase: number) => {
  const at = MathUtils.euclideanModulo(phase, 1)
  if (at < ground) return { ahead: MathUtils.lerp(stride, -stride, at / ground), raise: 0 }
  const u = (at - ground) / (1 - ground)
  return {
    ahead: MathUtils.lerp(-stride, stride, MathUtils.smoothstep(u, 0, 1)),
    raise: Math.sin(u * Math.PI) * step,
  }
}

const poseAt = (walk: Walk, phase: number): BodyPose => {
  const body = { ...BODY, ...walk.body(phase) }
  const even = footAt(walk, phase)
  const odd = footAt(walk, phase + 0.5)
  // the body rises and falls, but a foot that stands stays on the floor
  return {
    ...body,
    evenAhead: even.ahead,
    evenRaise: even.raise - body.lift,
    oddAhead: odd.ahead,
    oddRaise: odd.raise - body.lift,
  }
}

export const walkOf = (gait: Gait) => ({
  period: WALKS[gait].period,
  pose: (phase: number) => poseAt(WALKS[gait], phase),
})
