import type { ModelView, Pose } from '../controller-blueprint.types'

type Key = Pose & { at: number }

/** The three camera moves of the film, in seconds, with a hard cut between them. */
export const FILM: readonly (readonly Key[])[] = [
  // low over the right grip, around to the front and in on the touch pad
  [
    { at: 0, target: [26.5, 0.6, 4], turn: 80, lift: -14, roll: 62, height: 96.7 },
    { at: 0.8, target: [24.5, 1, 4], turn: 80, lift: -15, roll: 60, height: 99.9 },
    { at: 1.6, target: [34, -3.6, 4], turn: 72, lift: -17, roll: 49, height: 119.3 },
    { at: 2.4, target: [24, -5, 3], turn: 65.7, lift: -15, roll: 33.5, height: 134 },
    { at: 3.2, target: [18.5, -4.8, 4], turn: 54.5, lift: -13.5, roll: 21.4, height: 150 },
    { at: 4, target: [9.7, -3.8, 4.9], turn: 33.5, lift: -11, roll: 7.5, height: 165 },
    { at: 4.6, target: [3.9, -0.2, 5.1], turn: 14, lift: -9, roll: 2, height: 151 },
    { at: 5, target: [1.5, 4.2, 5.1], turn: 5.5, lift: -7, roll: 1, height: 133 },
    { at: 5.6, target: [0, 7.6, 5], turn: 1.8, lift: -2.5, roll: 0.3, height: 124 },
    { at: 6.53, target: [0, 8.6, 5], turn: 1, lift: 0, roll: 0, height: 122 },
  ],
  // over the triggers
  [
    { at: 6.53, target: [39.1, 28.5, -9.2], turn: 149.5, lift: 40, roll: 20, height: 126 },
    { at: 7.2, target: [41.5, 33.5, -8.3], turn: 141.2, lift: 41.6, roll: 25.2, height: 110 },
    { at: 7.97, target: [34.1, 9.1, -1.5], turn: 21.9, lift: 63.6, roll: 139.9, height: 128 },
  ],
  // the whole controller on its side, moving away
  [
    { at: 7.97, target: [1.7, 3.7, 0], turn: 0, lift: -11, roll: 94, height: 180 },
    { at: 8.4, target: [3.2, 4.2, 0], turn: 0.5, lift: -6.5, roll: 87.5, height: 232.6 },
    { at: 8.8, target: [3.6, 3.8, 0], turn: 4, lift: -1.4, roll: 82.2, height: 255.6 },
    { at: 9.4, target: [4.8, 2.8, 0], turn: 7.5, lift: 5.5, roll: 74.9, height: 276 },
    { at: 10.03, target: [5.3, 2.8, 0], turn: 11.3, lift: 9, roll: 68.6, height: 291 },
  ],
]

export const FILM_LENGTH = 10.03

/** A lamp passes over the grip while the film begins. */
export const LAMP = { from: -0.6, peak: 0.9, to: 2.6 } as const

/** The light strips come on during the first move. */
export const LIGHTS_ON = { from: 2.4, to: 4.6 } as const

export const VIEW_POSES: Record<ModelView, Pose> = {
  hero: { target: [0, -2, -4], turn: -24, lift: 16, roll: -6, height: 150, width: 190 },
  front: { target: [0, -3, 0], turn: 0, lift: 0, height: 130, width: 184 },
  rear: { target: [0, -3, 0], turn: 180, lift: 0, height: 130, width: 184 },
  top: { target: [0, 0, -5], turn: 0, lift: 89, height: 100, width: 184 },
  bottom: { target: [0, 0, -5], turn: 0, lift: -89, height: 100, width: 184 },
  left: { target: [0, -3, -5], turn: -90, lift: 0, height: 130, width: 90 },
  right: { target: [0, -3, -5], turn: 90, lift: 0, height: 130, width: 90 },
  sticks: { target: [25, 0, 16], turn: 34, lift: -34, height: 54, width: 60 },
  dpad: { target: [-49.6, 20, 12], turn: -22, lift: -26, height: 44, width: 52 },
  buttons: { target: [50.6, 20, 12], turn: 22, lift: -26, height: 50, width: 58 },
  touchpad: { target: [0, 26, 12], turn: 0, lift: -18, height: 62, width: 86 },
  triggers: { target: [46, 34, -14], turn: 140, lift: 30, height: 64, width: 70 },
}

const FIELDS = ['turn', 'lift', 'roll', 'height', 'width'] as const

const spline = (
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t0: number,
  t1: number,
  t2: number,
  t3: number,
  t: number,
) => {
  // a cubic through uneven keys: each key's speed comes from its two neighbours
  const span = t2 - t1
  const m1 = t2 === t0 ? 0 : ((p2 - p0) / (t2 - t0)) * span
  const m2 = t3 === t1 ? 0 : ((p3 - p1) / (t3 - t1)) * span
  const f = (t - t1) / span
  return (
    (2 * f ** 3 - 3 * f ** 2 + 1) * p1 +
    (f ** 3 - 2 * f ** 2 + f) * m1 +
    (-2 * f ** 3 + 3 * f ** 2) * p2 +
    (f ** 3 - f ** 2) * m2
  )
}

/** The camera at a moment of the film. */
export function filmPose(time: number): Pose {
  const shot = FILM.findLast((keys) => time >= keys[0].at) ?? FILM[0]
  const last = shot.length - 1
  const i = Math.min(
    last - 1,
    Math.max(
      0,
      shot.findLastIndex((key) => time >= key.at),
    ),
  )
  const keys = [i - 1, i, i + 1, i + 2].map((k) => shot[Math.min(last, Math.max(0, k))])
  const t = Math.min(Math.max(time, keys[1].at), keys[2].at)
  const blend = (read: (key: Key) => number) =>
    spline(
      ...(keys.map(read) as [number, number, number, number]),
      ...(keys.map(({ at }) => at) as [number, number, number, number]),
      t,
    )
  return {
    target: [0, 1, 2].map((axis) => blend((key) => key.target[axis])) as unknown as Pose['target'],
    turn: blend((key) => key.turn),
    lift: blend((key) => key.lift),
    roll: blend((key) => key.roll ?? 0),
    height: blend((key) => key.height),
  }
}

/** Between two poses, turning the short way around. */
export function mixPose(from: Pose, to: Pose, t: number): Pose {
  const mix = (a: number, b: number) => a + (b - a) * t
  const turn = ((((to.turn - from.turn) % 360) + 540) % 360) - 180
  const pose = Object.fromEntries(
    FIELDS.map((field) => [field, mix(from[field] ?? 0, to[field] ?? 0)]),
  ) as Pick<Required<Pose>, (typeof FIELDS)[number]>
  return {
    ...pose,
    turn: from.turn + turn * t,
    target: [0, 1, 2].map((axis) =>
      mix(from.target[axis], to.target[axis]),
    ) as unknown as Pose['target'],
  }
}
