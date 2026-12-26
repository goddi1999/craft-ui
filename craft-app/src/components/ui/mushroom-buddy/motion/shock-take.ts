import type { EyeShape, MouthShape } from '../model/face'
import type { BodyPose } from './expressions'
import { SHOCK_TIMES, shockAt, type ShockPose } from './shock'

/** Seconds a take that is started again takes to leave the pose it was in. */
const RESTART = 0.14
/** Seconds a take that is cut short takes to let go. */
const LET_GO = 0.22

/** What the head needs to draw the eyes on their stalks, and the hat in the air. */
export type PopPose = ShockPose['pop'] & { hatLift: number }

type Groups = Record<string, Record<string, number>>
/** `from` and `to` mixed, 0 to 1; without `from` it is `to` scaled. */
const mix = <T extends Groups>(from: T | null, to: T, share: number) =>
  Object.fromEntries(
    Object.entries(to).map(([group, values]) => [
      group,
      Object.fromEntries(
        Object.entries(values).map(([key, value]) => {
          const start = from?.[group][key] ?? 0
          return [key, start + (value - start) * share]
        }),
      ),
    ]),
  ) as T

const smooth = (u: number) => u * u * (3 - 2 * u)

/** Both lids meet in the middle of what is open. */
const squeezed = (eye: EyeShape, squeeze: number, wide: number): EyeShape => {
  const meet = (eye.lid + eye.lower) / 2
  return {
    ...eye,
    width: eye.width * (1 + wide),
    height: eye.height * (1 + wide),
    lid: eye.lid + (meet - eye.lid) * squeeze,
    lower: eye.lower + (meet - eye.lower) * squeeze,
    lidTilt: eye.lidTilt * (1 - squeeze),
  }
}

type Drawn = {
  body: BodyPose
  eyes: [EyeShape, EyeShape]
  mouth: MouthShape
  hat: { pitch: number; roll: number }
}

/**
 * Plays the shock take over whatever the buddy is doing. Started again in the middle it leaves
 * from the pose it is in; cut short it lets go of it. Either way nothing jumps.
 */
export function createShockTake() {
  let playing = false
  let time = 0
  /** The pose it was started again from, and for how long it has been leaving it. */
  let from: ShockPose | null = null
  let since = 0
  /** 1 while it plays; falls to 0 once it is cut short. */
  let hold = 1
  let leaving = false
  let onEnd: (() => void) | undefined

  const now = () => {
    const take = shockAt(time)
    const pose = from ? mix(from, take, smooth(Math.min(since / RESTART, 1))) : take
    return hold < 1 ? mix(null, pose, smooth(hold)) : pose
  }
  const stop = () => {
    playing = false
    from = null
    onEnd = undefined
  }

  return {
    /** `done` is called when it has played to its end, not when it is cut short. */
    play: (done?: () => void) => {
      from = playing ? now() : null
      playing = true
      leaving = false
      time = since = 0
      hold = 1
      onEnd = done
    },
    /** Lets go of the pose over a moment. */
    cancel: () => {
      leaving = playing
      onEnd = undefined
    },
    /** Ends it at once. */
    stop,
    /** Goes on by `delta` seconds, and tells whether it is playing. */
    step: (delta: number) => {
      if (!playing) return false
      since += delta
      if (leaving) hold -= delta / LET_GO
      else time += delta
      if (hold > 0 && time < SHOCK_TIMES.end) return true
      const done = onEnd
      stop()
      done?.()
      return true
    },
    /** The pose with the take added, and what the head draws on top. */
    apply: <T extends Drawn>(pose: T): T & { pop?: PopPose } => {
      if (!playing) return pose
      const take = now()
      const body = { ...pose.body }
      for (const key of Object.keys(take.body) as (keyof typeof take.body)[]) {
        body[key] += take.body[key]
      }
      const mouth = { ...pose.mouth }
      for (const key of Object.keys(take.mouth) as (keyof typeof take.mouth)[]) {
        mouth[key] = (mouth[key] ?? 0) + take.mouth[key]
      }
      mouth.open = Math.max(mouth.open, 0)
      mouth.width = Math.max(mouth.width, 0.1)
      return {
        ...pose,
        body,
        mouth,
        eyes: pose.eyes.map((eye) => squeezed(eye, take.eyes.squeeze, take.eyes.wide)),
        hat: { ...pose.hat, pitch: pose.hat.pitch + take.hat.pitch },
        pop: { ...take.pop, hatLift: take.hat.lift },
      }
    },
  }
}
