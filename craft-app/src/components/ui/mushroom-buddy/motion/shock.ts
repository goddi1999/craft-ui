import type { MouthShape } from '../model/face'
import type { BodyPose } from './expressions'

/*
 * The shock take, as a function of time: `shockAt(seconds)` gives what the take adds to the pose
 * the buddy has anyway, so any frame can be drawn alone. See SHOCKED.md for the timing chart.
 */

/** Seconds from the start of the take. */
export const SHOCK_TIMES = {
  /** Until here it only notices: it freezes, and the face of the mood comes in. */
  wind: 0.18,
  /** Fully wound up, and held for two frames of film. */
  wound: 0.4,
  snap: 0.48,
  /** The extreme, overshot. */
  peak: 0.56,
  /** Settled into the pose it holds. */
  held: 0.7,
  /** The body starts home. The eyes follow, and hit the head at `impact`. */
  release: 1.55,
  retract: 1.65,
  impact: 1.79,
  home: 2.0,
  armsHome: 2.12,
  end: 2.4,
} as const

/** The wind-up: down and small, the opposite of where it is going. */
const WIND = { squash: 0.12, headPitch: 10, bend: 5, arm: -20, armFront: 16 } as const
/** The extreme: stretched, bent back from the hips, arms flung wide and long, off the ground. */
const EXTREME = {
  overshoot: 1.15,
  squash: -0.05,
  bend: -14,
  shift: -0.2,
  /** Against the bend: the face stays on what it sees while the body flees. */
  headPitch: 8,
  arm: 50,
  armBack: -18,
  armReach: 0.3,
  /** The right side does a little less, so that the two halves are not mirror images. */
  right: 0.9,
} as const
const HOP = { height: 0.1, length: 0.28, legs: 24, landing: 0.04 } as const
/** Added to the small open mouth of the mood, up to a scream. */
const SCREAM = {
  open: 0.5,
  width: 0.28,
  billWidth: 0.4,
  billHeight: 0.42,
  curve: -0.08,
  drop: 0.08,
} as const
/** The hat is loose: it is thrown up, lands after the body, and jumps again when the eyes hit. */
const HAT = { lift: 0.36, length: 0.4, pitch: -12, second: 0.12, secondLength: 0.26 } as const
const POP = { overshoot: 1.18, back: 0.96, creep: 1.06 } as const
/** The held pose is never still. */
const TREMBLE = { rate: 13, eye: 0.03, headRoll: 1.2, arm: 4 } as const
/** The eyes hit the head: it is knocked back, and they splat wide before they are themselves again. */
const KNOCK = {
  headPitch: -6,
  rate: 3.2,
  fade: 8,
  splat: 0.35,
  splatRate: 4.5,
  splatFade: 7,
} as const
const NOTICE = { wide: 0.08, headPitch: -3 } as const

type ShockBody = Pick<
  BodyPose,
  | 'lift'
  | 'shift'
  | 'squash'
  | 'bend'
  | 'headPitch'
  | 'headRoll'
  | 'leftArm'
  | 'rightArm'
  | 'leftArmFront'
  | 'rightArmFront'
  | 'armReach'
  | 'leftLeg'
  | 'rightLeg'
>
type ShockMouth = Required<Pick<MouthShape, keyof typeof SCREAM>>

/** Everything is added to the pose of the moment, so a take can start and stop anywhere. */
export type ShockPose = {
  body: ShockBody
  mouth: ShockMouth
  /** `squeeze` shuts the eyes on the face, 0 to 1; `wide` is the share they are larger by. */
  eyes: { squeeze: number; wide: number }
  /** The eyes on their stalks: how far out, 0 to 1 and a little over, and how narrow the pupils. */
  pop: { out: number; slit: number; x: number; y: number }
  hat: { lift: number; pitch: number }
}

type Ease = (u: number) => number
const easeOut: Ease = (u) => 1 - (1 - u) ** 3
const easeIn: Ease = (u) => u ** 2
const easeInOut: Ease = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - 4 * (1 - u) ** 3)
const linear: Ease = (u) => u

const clamp01 = (u: number) => Math.min(1, Math.max(0, u))
/** Progress of `t` through a beat that starts at `start` and lasts `length`. */
const during = (t: number, start: number, length: number) => clamp01((t - start) / length)
/** A throw: up and down once, slow at the top. */
const arc = (u: number) => 4 * u * (1 - u)
/** A swing that dies away, starting from 0. */
const ring = (since: number, rate: number, fade: number) =>
  since <= 0 ? 0 : Math.exp(-fade * since) * Math.sin(Math.PI * 2 * rate * since)

type Key = readonly [at: number, value: number, ease?: Ease]
/** The value at `t` of keys in order; each key says how it is arrived at. */
const track = (t: number, keys: readonly Key[]) => {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [at, value, ease = easeInOut] = keys[i]
    if (t >= at) continue
    const [from, start] = keys[i - 1]
    return start + (value - start) * ease((t - from) / (at - from))
  }
  return keys[keys.length - 1][1]
}

const T = SHOCK_TIMES

/** What the take adds at `t` seconds. Before 0 and after `SHOCK_TIMES.end` that is nothing. */
export function shockAt(t: number): ShockPose {
  const notice = track(t, [
    [0, 0],
    [0.08, 1, easeOut],
    [T.wind, 1],
    [T.wound, 0],
  ])
  const wind = track(t, [
    [T.wind, 0],
    [T.wound, 1],
    [T.snap, 1],
    [T.peak, 0, easeOut],
  ])
  const body = track(t, [
    [T.snap, 0],
    [T.peak, EXTREME.overshoot, easeOut],
    [T.held, 1],
    [T.release, 1],
    [T.home, 0],
  ])
  // the arms set off after the body and come home last
  const arms = track(t, [
    [T.snap + 0.02, 0],
    [T.peak + 0.04, EXTREME.overshoot, easeOut],
    [T.held + 0.04, 1],
    [T.release + 0.07, 1],
    [T.armsHome, 0],
  ])
  // out fast, pulled back like elastic: full speed into the head
  const out = track(t, [
    [T.snap, 0],
    [T.peak, POP.overshoot, easeOut],
    [T.peak + 0.1, POP.back],
    [T.held + 0.06, 1],
    [T.retract, POP.creep, linear],
    [T.impact, 0, easeIn],
  ])
  const slit = track(t, [
    [T.peak, 0],
    [T.held + 0.1, 1, easeOut],
    [T.retract, 1],
    [T.impact, 0],
  ])
  const scream = track(t, [
    [T.snap, 0],
    [T.peak + 0.01, 1, easeOut],
    [T.release + 0.05, 1],
    [T.home - 0.05, 0],
  ])

  const hop = during(t, T.snap, HOP.length)
  const landed = t - T.snap - HOP.length
  const flight = during(t, T.snap + 0.02, HAT.length)
  const second = during(t, T.impact, HAT.secondLength)
  const hit = t - T.impact
  // whatever still swings is brought to rest by the end
  const tail = 1 - easeInOut(during(t, T.end - 0.2, 0.2))
  const tremble =
    Math.sin(Math.PI * 2 * TREMBLE.rate * t) *
    easeInOut(during(t, T.held - 0.1, 0.1)) *
    (1 - 0.5 * during(t, T.held, T.release - T.held)) *
    (1 - easeInOut(during(t, T.release, 0.15)))

  const arm = WIND.arm * wind + EXTREME.arm * arms
  const armFront = WIND.armFront * wind + EXTREME.armBack * arms
  const legs = Math.sin(hop * Math.PI) * HOP.legs

  return {
    body: {
      lift: arc(hop) * HOP.height,
      shift: EXTREME.shift * body,
      squash: WIND.squash * wind + EXTREME.squash * body + HOP.landing * ring(landed, 4, 10) * tail,
      bend: WIND.bend * wind + EXTREME.bend * body,
      headPitch:
        NOTICE.headPitch * notice +
        WIND.headPitch * wind +
        EXTREME.headPitch * body +
        KNOCK.headPitch * ring(hit, KNOCK.rate, KNOCK.fade) * tail,
      headRoll: tremble * TREMBLE.headRoll,
      leftArm: arm + tremble * TREMBLE.arm,
      rightArm: arm * EXTREME.right - tremble * TREMBLE.arm,
      leftArmFront: armFront,
      rightArmFront: armFront,
      armReach: EXTREME.armReach * arms,
      leftLeg: legs,
      rightLeg: -legs * EXTREME.right,
    },
    mouth: {
      open: -wind + SCREAM.open * scream,
      width: -0.1 * wind + SCREAM.width * scream,
      billWidth: SCREAM.billWidth * scream,
      billHeight: SCREAM.billHeight * scream,
      curve: SCREAM.curve * scream,
      drop: SCREAM.drop * scream,
    },
    eyes: {
      squeeze: wind,
      wide:
        NOTICE.wide * notice +
        (hit > 0
          ? KNOCK.splat *
            Math.exp(-KNOCK.splatFade * hit) *
            Math.cos(Math.PI * 2 * KNOCK.splatRate * hit) *
            tail
          : 0),
    },
    pop: { out, slit, x: tremble * TREMBLE.eye, y: -tremble * TREMBLE.eye * 0.6 },
    hat: {
      lift: arc(flight) * HAT.lift + arc(second) * HAT.second,
      pitch:
        Math.sin(flight * Math.PI) * HAT.pitch +
        5 * ring(t - T.impact - HAT.secondLength, 3, 7) * tail,
    },
  }
}
