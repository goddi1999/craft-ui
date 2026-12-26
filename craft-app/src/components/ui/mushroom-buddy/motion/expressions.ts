import type { EyeShape, MouthShape } from '../model/face'
import type { BuddyExpression } from '../mushroom-buddy.types'

/** How the body stands. Turns are in degrees; `left` and `right` are sides of the picture. */
export type BodyPose = {
  /** Height over the ground. */
  lift: number
  /** How far in front of its place it is. */
  shift: number
  /** Tips the whole body back, legs and all; -90 lies flat on the back. */
  pitch: number
  /** Share of its height it is pressed down by. */
  squash: number
  /** The same for everything above the hips; the legs keep their length. */
  press: number
  lean: number
  /** Leans from the hips, over legs that stay where they are. */
  bend: number
  roll: number
  yaw: number
  /** Turns the shoulders against the hips. */
  twist: number
  /** More than 0 looks down. */
  headPitch: number
  headYaw: number
  headRoll: number
  /** How far an arm is raised from hanging straight down, sideways and to the front. */
  leftArm: number
  rightArm: number
  leftArmFront: number
  rightArmFront: number
  /** Share both arms are longer by. */
  armReach: number
  /** How far a leg swings to the front. */
  leftLeg: number
  rightLeg: number
  /** Share a leg is longer by. */
  leftReach: number
  rightReach: number
}

export type BuddyPose = {
  body: BodyPose
  eyes: readonly [left: EyeShape, right: EyeShape]
  mouth: MouthShape
  effects: Effects
}

/** What a mood adds over time: to the body, and to where both eyes look. */
export type Motion = (seconds: number) => {
  body?: Partial<BodyPose>
  mouth?: Partial<MouthShape>
  look?: readonly [x: number, y: number]
}

/** What leaves the face, 0 to 1: the Zs of sleep, tears thrown by laughter, tears welling up. */
export type Effects = { zs: number; tears: number; pools: number }

type Mood = {
  body?: Partial<BodyPose>
  eyes?: Partial<EyeShape> | readonly [Partial<EyeShape>, Partial<EyeShape>]
  mouth?: Partial<MouthShape>
  effects?: Partial<Effects>
  motion: Motion
}

export const NO_EFFECTS: Effects = { zs: 0, tears: 0, pools: 0 }

export const BODY: BodyPose = {
  lift: 0,
  shift: 0,
  pitch: 0,
  squash: 0,
  press: 0,
  lean: 0,
  bend: 0,
  roll: 0,
  yaw: 0,
  twist: 0,
  headPitch: 0,
  headYaw: 0,
  headRoll: 0,
  leftArm: 34,
  rightArm: 34,
  leftArmFront: 0,
  rightArmFront: 0,
  armReach: 0,
  leftLeg: 0,
  rightLeg: 0,
  leftReach: 0,
  rightReach: 0,
}
const EYE: EyeShape = {
  width: 0.31,
  height: 0.53,
  x: 0,
  y: 0,
  lid: 1,
  lidTilt: 0,
  lower: -1,
  smile: 0,
}
const MOUTH: MouthShape = {
  width: 0.4,
  curve: 0.05,
  skew: 0,
  open: 0,
  billWidth: 0.86,
  billHeight: 0.62,
}

const wave = (seconds: number, period: number) => Math.sin((seconds / period) * Math.PI * 2)
/** Rests at 0, and goes to 1 and back once in every `period`, for `share` of it. */
const now = (seconds: number, period: number, share: number) => {
  const part = ((seconds / period) % 1) / share
  return part < 1 ? Math.sin(part * Math.PI) ** 2 : 0
}

const MOODS: Record<BuddyExpression, Mood> = {
  happy: {
    body: { leftArm: 48, rightArm: 48 },
    eyes: { width: 0.4, height: 0.4, lid: -1, lower: -0.5, smile: 0.2 },
    mouth: { width: 0.46, curve: 0.13, open: 0.1, billHeight: 0.66 },
    motion: (t) => ({
      body: { roll: wave(t, 1.8) * 3, headRoll: wave(t, 1.8) * -5, lift: now(t, 0.9, 1) * 0.05 },
    }),
  },
  excited: {
    body: { leftArm: 138, rightArm: 138, headPitch: -6 },
    eyes: { width: 0.35, height: 0.55 },
    mouth: { width: 0.5, curve: 0.1, open: 0.3, billWidth: 0.88, billHeight: 0.7 },
    motion: (t) => {
      const jump = Math.abs(wave(t, 1.1))
      return {
        body: {
          lift: jump * 0.42,
          squash: (1 - jump) ** 4 * 0.1,
          leftArm: wave(t, 0.36) * 10,
          rightArm: wave(t, 0.36) * 10,
          leftLeg: jump * 14,
          rightLeg: jump * -14,
        },
      }
    },
  },
  wink: {
    body: { headRoll: -9, rightArm: 142, roll: -2 },
    eyes: [{}, { width: 0.36, lid: -1, lower: -0.3, smile: 0.12 }],
    mouth: { width: 0.44, curve: 0.11, skew: 0.04 },
    motion: (t) => ({ body: { rightArm: wave(t, 0.5) * 14 * now(t, 3.2, 0.7) } }),
  },
  smug: {
    body: { headPitch: -7, headYaw: -10, headRoll: 4, leftArm: 24, rightArm: 24, lean: -3 },
    eyes: { lid: 0.12, lidTilt: 0.08, x: -0.03 },
    mouth: { curve: 0.07, skew: 0.07 },
    motion: (t) => ({ body: { headPitch: now(t, 4, 0.4) * -6, headRoll: wave(t, 4) * 2 } }),
  },
  pleading: {
    body: {
      headPitch: 5,
      headRoll: 5,
      leftArm: -38,
      rightArm: -38,
      leftArmFront: 66,
      rightArmFront: 66,
    },
    eyes: { width: 0.38, height: 0.58, lidTilt: -0.4, lid: 0.86, y: 0.01 },
    mouth: { width: 0.26, curve: -0.05, billWidth: 0.7, billHeight: 0.5 },
    motion: (t) => ({
      body: {
        roll: wave(t, 2.4) * 3,
        leftArmFront: wave(t, 1.2) * 5,
        rightArmFront: wave(t, 1.2) * 5,
      },
    }),
  },
  surprised: {
    body: { headPitch: -8, lean: -5, leftArm: 78, rightArm: 78, lift: 0.04 },
    eyes: { width: 0.38, height: 0.62, y: -0.02 },
    mouth: { width: 0.25, curve: 0, open: 0.32, billWidth: 0.66, billHeight: 0.68 },
    motion: (t) => ({ body: { headRoll: wave(t, 0.16) * now(t, 3.4, 0.2) * 2 } }),
  },
  // stunned: tall eyes, the mouth fallen open, leaning away. The take itself is in shock.ts
  shocked: {
    body: { headPitch: -4, lean: -6, leftArm: 58, rightArm: 58, leftArmFront: 12, rightArmFront: 12 },
    eyes: { width: 0.34, height: 0.66 },
    mouth: { width: 0.3, curve: -0.04, open: 0.4, billWidth: 0.72, billHeight: 0.78 },
    motion: (t) => {
      const shiver = now(t, 3, 0.25)
      return {
        body: { headRoll: wave(t, 0.14) * shiver * 1.5, leftArm: wave(t, 0.14) * shiver * 3 },
      }
    },
  },
  confused: {
    body: { headRoll: 13, rightArm: 108, rightArmFront: 24, headYaw: 6 },
    eyes: [
      { width: 0.33, height: 0.58 },
      { lid: 0.1, lidTilt: 0.12 },
    ],
    mouth: { width: 0.34, curve: -0.03, skew: -0.05 },
    motion: (t) => ({
      body: { headRoll: now(t, 4.6, 0.55) * -24, rightArm: wave(t, 0.5) * 5 },
    }),
  },
  skeptical: {
    body: { headYaw: 14, headRoll: -6, lean: -3 },
    eyes: [
      { lid: 0.1, lidTilt: 0.15 },
      { lid: 0.62, lidTilt: -0.2 },
    ],
    mouth: { width: 0.34, curve: -0.06, skew: 0.02 },
    motion: (t) => {
      const roll = now(t, 4.4, 0.5)
      return { look: [roll * 0.07, roll * 0.06], body: { headYaw: roll * -10 } }
    },
  },
  unamused: {
    body: { headPitch: 5, leftArm: 20, rightArm: 20 },
    eyes: { lid: -0.12, lower: -0.75 },
    mouth: { width: 0.38, curve: -0.07, billHeight: 0.56 },
    motion: (t) => ({
      look: [now(t, 5, 0.42) * -0.09, 0],
      body: { headYaw: now(t, 5, 0.42) * -14, rightLeg: now(t, 0.7, 0.6) * 9 },
    }),
  },
  sleepy: {
    body: { headPitch: 12, headRoll: 6, leftArm: 18, rightArm: 18, lean: 3 },
    eyes: { lid: -0.5, lower: -0.85, lidTilt: -0.1 },
    mouth: { width: 0.2, curve: 0, open: 0.1, billWidth: 0.74 },
    motion: (t) => ({
      body: { headPitch: now(t, 4.8, 0.8) * 16, squash: wave(t, 4.8) * 0.012 },
    }),
  },
  sad: {
    body: { headPitch: 20, lean: 7, leftArm: 12, rightArm: 12, squash: 0.03 },
    eyes: { height: 0.48, lidTilt: -0.75, lid: 0.35 },
    mouth: { width: 0.36, curve: -0.12, billHeight: 0.58 },
    motion: (t) => ({ body: { headYaw: wave(t, 5) * 6, squash: now(t, 3.6, 0.6) * 0.025 } }),
  },
  angry: {
    body: { headPitch: 8, lean: 6, leftArm: 56, rightArm: 56 },
    eyes: { lid: 0.25, lidTilt: 0.95, lower: -0.8 },
    mouth: { width: 0.42, curve: -0.12, billHeight: 0.58 },
    motion: (t) => {
      const fit = now(t, 2.6, 0.45)
      return {
        body: {
          headYaw: wave(t, 0.12) * fit * 4,
          leftLeg: Math.abs(wave(t, 0.5)) * fit * 24,
          leftArm: fit * 16,
          rightArm: fit * 16,
        },
      }
    },
  },
  // a long yawn with the head back, then it droops, and a Z or two get away
  yawn: {
    body: { headPitch: -10, leftArm: 16, rightArm: 16, lean: -2 },
    eyes: [
      { lid: -0.55, lower: -0.8, lidTilt: -0.15 },
      { lid: -0.3, lower: -0.8, lidTilt: -0.15 },
    ],
    mouth: { width: 0.4, curve: -0.08, open: 0.2, billWidth: 0.9, billHeight: 0.8 },
    effects: { zs: 0.85 },
    motion: (t) => {
      const wide = now(t, 5.2, 0.55)
      return {
        // the whole bill stretches with the mouth, so that the lips stay inside it
        mouth: {
          open: 0.2 + wide * 0.55,
          width: 0.4 + wide * 0.1,
          billWidth: 0.9 + wide * 0.15,
          billHeight: 0.8 + wide * 0.5,
        },
        body: {
          headPitch: wide * -12,
          lean: wide * -5,
          leftArm: wide * 30,
          rightArm: wide * 30,
          squash: (1 - wide) * 0.015,
        },
      }
    },
  },
  // doubled up, the head thrown back and shaking, tears flying from both eyes
  laugh: {
    body: {
      headPitch: -8,
      lean: -4,
      leftArm: 60,
      rightArm: 60,
      leftArmFront: 20,
      rightArmFront: 20,
    },
    eyes: { lid: -1, lower: -1, smile: 0.26, width: 0.36 },
    mouth: { width: 0.52, curve: 0.2, open: 0.5, billWidth: 0.92, billHeight: 0.76 },
    effects: { tears: 1 },
    motion: (t) => {
      const fit = 0.6 + 0.4 * now(t, 3.2, 0.7)
      return {
        body: {
          headPitch: wave(t, 0.26) * 5 * fit,
          squash: Math.abs(wave(t, 0.26)) * 0.035 * fit,
          roll: wave(t, 1.3) * 4,
          leftArm: wave(t, 0.52) * 10,
          rightArm: wave(t, 0.52) * -10,
        },
      }
    },
  },
  // moved: big wet eyes, a small brave smile and a tremble of the chin
  teary: {
    body: { headPitch: 3, leftArm: 24, rightArm: 24, leftArmFront: 10, rightArmFront: 10 },
    eyes: { width: 0.38, height: 0.6, lidTilt: -0.45, lid: 0.9, lower: -1 },
    mouth: { width: 0.3, curve: 0.09, open: 0.04, billWidth: 0.74, billHeight: 0.56 },
    effects: { pools: 1 },
    motion: (t) => {
      const tremble = now(t, 4.2, 0.35)
      return {
        look: [0, 0.02],
        mouth: { curve: 0.09 + wave(t, 0.14) * 0.03 * tremble },
        body: { headRoll: wave(t, 0.14) * 1.2 * tremble, headPitch: wave(t, 4.2) * 2 },
      }
    },
  },
  // fast asleep: shut eyes, a small round mouth, slow deep breaths and Zs
  sleep: {
    body: { headPitch: 15, headRoll: 5, lean: 4, leftArm: 8, rightArm: 8 },
    eyes: { lid: -0.3, lower: -0.3, smile: -0.09 },
    mouth: { width: 0.14, curve: 0, open: 0.26, billWidth: 0.6, billHeight: 0.5 },
    effects: { zs: 1 },
    motion: (t) => ({
      body: {
        squash: wave(t, 3.6) * 0.022,
        headPitch: wave(t, 3.6) * 2.5,
        leftArm: wave(t, 3.6) * 2,
        rightArm: wave(t, 3.6) * 2,
      },
    }),
  },
}

const toPose = ({ body, eyes = {}, mouth, effects }: Mood): BuddyPose => {
  const [left, right] = 'length' in eyes ? eyes : [eyes, eyes]
  return {
    body: { ...BODY, ...body },
    eyes: [
      { ...EYE, ...left },
      { ...EYE, ...right },
    ],
    mouth: { ...MOUTH, ...mouth },
    effects: { ...NO_EFFECTS, ...effects },
  }
}

export const moodOf = (expression: BuddyExpression) => ({
  pose: toPose(MOODS[expression]),
  motion: MOODS[expression].motion,
})
