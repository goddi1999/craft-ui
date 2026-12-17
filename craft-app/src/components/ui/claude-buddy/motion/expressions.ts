import type { ClaudeExpression } from '../claude-buddy.types'
import type { EyeShape } from '../model/eye'

/** How he stands. Turns are in degrees; `left` and `right` are sides of the picture. */
export type BodyPose = {
  /** Height over the ground. */
  lift: number
  /** Share of his height he is pressed down by. */
  squash: number
  /** The same for everything above the legs. */
  press: number
  /** More than 0 leans to the front, over legs that stay where they are. */
  lean: number
  roll: number
  yaw: number
  /** Turns the body against the legs. */
  twist: number
  /** How far an arm is raised from pointing straight out, and swung to the front. */
  leftArm: number
  rightArm: number
  leftArmFront: number
  rightArmFront: number
  /** Share both arms are longer by. */
  armReach: number
  /** The first and third leg, and the second and fourth: how far in front, and how far up. */
  evenAhead: number
  evenRaise: number
  oddAhead: number
  oddRaise: number
  /** How far the last leg alone is raised, to tap the floor. */
  tap: number
}

export type ClaudePose = { body: BodyPose; eyes: readonly [left: EyeShape, right: EyeShape] }

/** What a mood adds over time: to the body, and to where both eyes look. */
export type Motion = (seconds: number) => {
  body?: Partial<BodyPose>
  look?: readonly [x: number, y: number]
}

type Mood = {
  body?: Partial<BodyPose>
  eyes?: Partial<EyeShape> | readonly [Partial<EyeShape>, Partial<EyeShape>]
  motion: Motion
}

export const BODY: BodyPose = {
  lift: 0,
  squash: 0,
  press: 0,
  lean: 0,
  roll: 0,
  yaw: 0,
  twist: 0,
  leftArm: 0,
  rightArm: 0,
  leftArmFront: 0,
  rightArmFront: 0,
  armReach: 0,
  evenAhead: 0,
  evenRaise: 0,
  oddAhead: 0,
  oddRaise: 0,
  tap: 0,
}
/** The slots of the icon. */
const EYE: EyeShape = {
  width: 0.17,
  height: 0.46,
  x: 0,
  y: 0,
  lid: 1,
  lidTilt: 0,
  lower: -1,
  smile: 0,
}

const wave = (seconds: number, period: number) => Math.sin((seconds / period) * Math.PI * 2)
/** Rests at 0, and goes to 1 and back once in every `period`, for `share` of it. */
const now = (seconds: number, period: number, share: number) => {
  const part = ((seconds / period) % 1) / share
  return part < 1 ? Math.sin(part * Math.PI) ** 2 : 0
}

const MOODS: Record<ClaudeExpression, Mood> = {
  neutral: {
    motion: (t) => {
      const glance = now(t, 6, 0.3)
      return { look: [glance * 0.07, 0], body: { twist: glance * 5 } }
    },
  },
  happy: {
    body: { leftArm: 14, rightArm: 14 },
    eyes: { width: 0.36, height: 0.34, lid: -1, lower: -0.6, smile: 0.17 },
    motion: (t) => ({
      body: {
        roll: wave(t, 1.8) * 3.5,
        press: now(t, 0.9, 1) * 0.04,
        leftArm: wave(t, 0.9) * 8,
        rightArm: wave(t, 0.9) * -8,
      },
    }),
  },
  excited: {
    body: { leftArm: 52, rightArm: 52 },
    eyes: { width: 0.22, height: 0.52 },
    motion: (t) => {
      const jump = Math.abs(wave(t, 1.1))
      return {
        body: {
          lift: jump * 0.36,
          squash: (1 - jump) ** 4 * 0.13,
          leftArm: wave(t, 0.36) * 14,
          rightArm: wave(t, 0.36) * 14,
          evenAhead: jump * 0.1,
          oddAhead: jump * -0.1,
        },
      }
    },
  },
  wink: {
    body: { roll: 5, rightArm: 48 },
    eyes: [{}, { width: 0.34, lid: -1, lower: -0.3, smile: 0.11 }],
    motion: (t) => ({ body: { rightArm: wave(t, 0.5) * 18 * now(t, 3.2, 0.7) } }),
  },
  smug: {
    body: { lean: -6, yaw: -8, roll: -2, leftArm: -12, rightArm: -12 },
    eyes: { width: 0.24, lid: 0.05, lidTilt: 0.15, x: -0.04 },
    motion: (t) => ({ body: { lean: now(t, 4, 0.4) * -5, roll: wave(t, 4) * 1.5 } }),
  },
  pleading: {
    body: { lean: 5, roll: 3, leftArmFront: 82, rightArmFront: 82, armReach: 0.35 },
    eyes: { width: 0.3, height: 0.54, lidTilt: -0.5, lid: 0.82 },
    motion: (t) => ({
      body: {
        roll: wave(t, 2.4) * 2.5,
        leftArm: 8 + wave(t, 1.2) * 8,
        rightArm: 8 + wave(t, 1.2) * 8,
      },
    }),
  },
  surprised: {
    body: { lean: -8, leftArm: 32, rightArm: 32, squash: -0.04 },
    eyes: { width: 0.28, height: 0.6, y: 0.02 },
    motion: (t) => ({ body: { roll: wave(t, 0.16) * now(t, 3.4, 0.2) * 1.5 } }),
  },
  confused: {
    body: { roll: 6, rightArm: 56 },
    eyes: [
      { width: 0.22, height: 0.54 },
      { width: 0.24, lid: 0.05, lidTilt: 0.2 },
    ],
    motion: (t) => ({ body: { roll: now(t, 4.6, 0.55) * -12, rightArm: wave(t, 0.5) * 8 } }),
  },
  skeptical: {
    body: { yaw: 10, roll: -3, lean: -3 },
    eyes: [
      { width: 0.26, lid: -0.1, lidTilt: 0.2 },
      { width: 0.2, height: 0.5 },
    ],
    motion: (t) => {
      const roll = now(t, 4.4, 0.5)
      return { look: [roll * 0.08, roll * 0.03], body: { yaw: roll * -8 } }
    },
  },
  unamused: {
    body: { leftArm: -18, rightArm: -18 },
    eyes: { width: 0.28, lid: -0.1, lower: -0.75 },
    motion: (t) => ({
      look: [now(t, 5, 0.42) * -0.1, 0],
      body: { yaw: now(t, 5, 0.42) * -9, tap: now(t, 0.7, 0.6) * 0.09 },
    }),
  },
  sleepy: {
    body: { lean: 5, roll: 3, leftArm: -34, rightArm: -34 },
    eyes: { width: 0.28, lid: -0.5, lower: -0.75, lidTilt: -0.1 },
    motion: (t) => ({
      body: { lean: now(t, 4.8, 0.8) * 9, press: 0.03 + wave(t, 4.8) * 0.02 },
    }),
  },
  sad: {
    body: { lean: 9, leftArm: -52, rightArm: -52, press: 0.05 },
    eyes: { width: 0.28, height: 0.44, lidTilt: -0.9, lid: 0.3, y: -0.06 },
    motion: (t) => ({ body: { twist: wave(t, 5) * 5, press: now(t, 3.6, 0.6) * 0.035 } }),
  },
  angry: {
    body: { lean: 8, leftArm: -14, rightArm: -14 },
    eyes: { width: 0.3, height: 0.46, lid: 0.2, lidTilt: 1.05, lower: -0.85 },
    motion: (t) => {
      const fit = now(t, 2.6, 0.45)
      const stamp = wave(t, 0.5)
      return {
        body: {
          twist: wave(t, 0.12) * fit * 3,
          evenRaise: Math.max(stamp, 0) * fit * 0.13,
          oddRaise: Math.max(-stamp, 0) * fit * 0.13,
          leftArm: fit * 34,
          rightArm: fit * 34,
        },
      }
    },
  },
}

const toPose = ({ body, eyes = {} }: Mood): ClaudePose => {
  const [left, right] = 'length' in eyes ? eyes : [eyes, eyes]
  return {
    body: { ...BODY, ...body },
    eyes: [
      { ...EYE, ...left },
      { ...EYE, ...right },
    ],
  }
}

export const moodOf = (expression: ClaudeExpression) => ({
  pose: toPose(MOODS[expression]),
  motion: MOODS[expression].motion,
})
