import { BODY, type BodyPose } from '@/components/ui/mushroom-buddy/stage'

import { SIT_FPS, SIT_STOOL } from '../buddy-sit.constants'
import { flight, sway, track, type Key } from './tracks'

/*
 * Sitting down on a stool, after a pose sheet of eight drawings at 24 pictures a second. The buddy
 * has no knees and the seat is above its bottom, so it does not lower itself: it hops up backwards
 * and lands on the seat. Everything is a function of time, so any frame can be drawn on its own.
 *
 *   frame | pose                                      | why
 *   1     | stands in front of the stool              | the start
 *   5     | ducks, arms back                          | winds up for the jump (not on the sheet)
 *   7     | pushes off, stretched                     | the feet leave the floor
 *   9     | in the air, arms thrown forward           | sheet 2
 *   15    | top of the jump, bottom leads, bent over  | sheet 3
 *   20    | comes down over the seat, legs come up    | sheet 4
 *   24    | lands at full speed                       | sheet 5: the contact
 *   26    | sinks in, head and arms drop, feet fly up | sheet 6: the weight arrives
 *   32    | rocks back, stretched                     | sheet 7: the recoil
 *   44    | sits, hands on the legs                   | sheet 8: at rest
 */

/** Seconds at a frame of the sheet. */
const at = (frame: number) => (frame - 1) / SIT_FPS

/** How high the buddy is when it sits, and how far in front of the stool it stands. */
const SEATED = SIT_STOOL.height - 0.5
const IN_FRONT = 1.2
const TAKE_OFF = at(7)
const LANDING = at(24)

export const SIT_SECONDS = at(44)

const jump = flight(0, SEATED, 0.2, LANDING - TAKE_OFF)

/** Loose parts arrive later than the body that carries them, and not both at once. */
const LATE = { head: 0.045, leftArm: 0.03, rightArm: 0.07, rightLeg: 0.035 } as const

const squash = track([
  [0, 0],
  [at(5), 0.13, 'out'],
  [TAKE_OFF, -0.11, 'in'],
  [at(13), 0, 'out'],
])
const bend = track([
  [0, 0],
  [at(5), 17, 'out'],
  [TAKE_OFF, 3, 'in'],
  [at(15), 30],
  [at(20), 41],
  [LANDING, 24, 'linear'],
  [at(26), 27, 'out'],
  [at(32), -6],
  [at(44), 3],
])
/** The soft body gives in after the bottom has landed, and springs back past its shape. */
const press = track([
  [LANDING, 0],
  [at(26), 0.15, 'out'],
  [at(32), -0.05],
  [at(37), 0.015],
  [at(44), 0],
])
const headPitch = track([
  [0, 0],
  [at(5), 9, 'out'],
  [at(9), -9],
  [at(15), -15],
  [at(20), -20],
  [LANDING, -8, 'linear'],
  [at(26.5), 11, 'out'],
  [at(32), -7],
  [at(44), 0],
])
const armFront = track([
  [0, 0],
  [at(5), -36, 'out'],
  [at(9), 56, 'in'],
  [at(15), 78, 'out'],
  [at(20), 86],
  [LANDING, 72, 'linear'],
  [at(27), 38, 'out'],
  [at(32), 60],
  [at(44), 46],
])
const arm = track([
  [0, 40],
  [at(5), 48, 'out'],
  [at(15), 30],
  [LANDING, 28],
  [at(27), 46, 'out'],
  [at(44), 30],
])
const leg = track([
  [TAKE_OFF, 0],
  [at(9), -11, 'out'],
  [at(15), 40],
  [at(20), 66],
  [LANDING, 76, 'linear'],
  [at(26.5), 92, 'out'],
  [at(32), 71],
  [at(44), 78],
])
const legReach = track([
  [TAKE_OFF, 0],
  [at(9), 0.07, 'out'],
  [at(15), 0],
  [LANDING, -0.06],
])
const roll = track([
  [TAKE_OFF, 0],
  [at(15), 2.5],
  [at(26), -2],
  [at(44), 0],
])

/** On the stool for `seconds`: it rocks a little and kicks a foot now and then. */
const rest = (seconds: number): Partial<BodyPose> => {
  const share = Math.min(seconds / 0.9, 1) ** 2 * (3 - 2 * Math.min(seconds / 0.9, 1))
  return {
    roll: sway(seconds, 4.2, 0.25) * 2.5 * share,
    headYaw: sway(seconds, 4.2, 0.5) * 8 * share,
    headRoll: sway(seconds, 4.2, 0.3) * -3 * share,
    leftLeg: 78 + Math.max(0, sway(seconds, 2.1, 0.3)) * 11 * share,
    rightLeg: 78 + Math.max(0, -sway(seconds, 2.1, 0.55)) * 11 * share,
  }
}

/** In front of the stool for `seconds`: it sways from foot to foot. */
export const standing = (seconds: number): BodyPose => ({
  ...BODY,
  shift: IN_FRONT,
  leftArm: 40,
  rightArm: 40,
  roll: Math.sin((seconds / 1.9) * Math.PI * 2) * 2.5,
  headRoll: Math.sin((seconds / 1.9 - 0.12) * Math.PI * 2) * -4,
})

/** The body `seconds` after it began to sit down; past the end it rests on the stool. */
export function sitting(seconds: number): BodyPose {
  const inAir = seconds > TAKE_OFF && seconds < LANDING
  const flown = Math.min(Math.max(seconds - TAKE_OFF, 0), LANDING - TAKE_OFF)
  return {
    ...BODY,
    // in the air nothing pushes: the height is a throw, and the way back is even
    lift: seconds < LANDING ? (inAir ? jump(flown) : 0) : SEATED,
    shift: IN_FRONT * (1 - flown / (LANDING - TAKE_OFF)),
    squash: squash(seconds),
    bend: bend(seconds),
    press: press(seconds),
    roll: roll(seconds),
    headPitch: headPitch(seconds - LATE.head),
    leftArm: arm(seconds - LATE.leftArm),
    rightArm: arm(seconds - LATE.rightArm),
    leftArmFront: armFront(seconds - LATE.leftArm),
    rightArmFront: armFront(seconds - LATE.rightArm),
    leftLeg: leg(seconds),
    rightLeg: leg(seconds - LATE.rightLeg),
    leftReach: legReach(seconds),
    rightReach: legReach(seconds - LATE.rightLeg),
    ...(seconds > SIT_SECONDS ? rest(seconds - SIT_SECONDS) : {}),
  }
}

// --- getting off again ---------------------------------------------------------------------------

const PUSH = 0.3
const DOWN = PUSH + 0.42
export const STAND_SECONDS = DOWN + 0.62

const hop = flight(SEATED, 0, 0.07, DOWN - PUSH)
const seated: Record<string, Key> = { bend: [0, 3], arm: [0, 30], armFront: [0, 46], leg: [0, 78] }

const off = {
  // leans in and tucks the feet under before it pushes
  bend: track([
    seated.bend,
    [PUSH, 30, 'out'],
    [DOWN, 8],
    [DOWN + 0.1, 14, 'out'],
    [STAND_SECONDS, 0],
  ]),
  headPitch: track([
    [0, 0],
    [PUSH, -14, 'out'],
    [DOWN, -4],
    [DOWN + 0.13, 8, 'out'],
    [STAND_SECONDS, 0],
  ]),
  armFront: track([
    seated.armFront,
    [PUSH, -24, 'out'],
    [PUSH + 0.2, 62, 'in'],
    [DOWN + 0.14, 16, 'out'],
    [STAND_SECONDS, 0],
  ]),
  arm: track([seated.arm, [PUSH + 0.2, 52], [STAND_SECONDS, 40]]),
  leg: track([seated.leg, [PUSH, 58, 'out'], [DOWN, 6, 'in'], [DOWN + 0.08, 0, 'out']]),
  legReach: track([
    [0, -0.06],
    [PUSH, -0.06],
    [DOWN, 0.03],
    [DOWN + 0.08, 0, 'out'],
  ]),
  // the feet hit the floor and stay there: the whole body gives in over them
  squash: track([
    [DOWN, 0],
    [DOWN + 0.09, 0.14, 'out'],
    [DOWN + 0.33, -0.03],
    [STAND_SECONDS, 0],
  ]),
}

/** The body `seconds` after it began to get off; past the end it stands. */
export function standingUp(seconds: number): BodyPose {
  if (seconds >= STAND_SECONDS) return standing(seconds - STAND_SECONDS)
  const flown = Math.min(Math.max(seconds - PUSH, 0), DOWN - PUSH)
  return {
    ...BODY,
    lift: seconds < DOWN ? (seconds > PUSH ? hop(flown) : SEATED) : 0,
    shift: IN_FRONT * (flown / (DOWN - PUSH)),
    squash: off.squash(seconds),
    bend: off.bend(seconds),
    headPitch: off.headPitch(seconds - LATE.head),
    leftArm: off.arm(seconds - LATE.leftArm),
    rightArm: off.arm(seconds - LATE.rightArm),
    leftArmFront: off.armFront(seconds - LATE.leftArm),
    rightArmFront: off.armFront(seconds - LATE.rightArm),
    leftLeg: off.leg(seconds),
    rightLeg: off.leg(seconds - LATE.rightLeg),
    leftReach: off.legReach(seconds),
    rightReach: off.legReach(seconds - LATE.rightLeg),
  }
}
