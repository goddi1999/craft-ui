import type { ModelView, Pose } from '../xbox-controller.types'

type Key = Pose & {
  at: number
  /** Brightness of the studio, and the way it is turned around the controller in degrees. */
  studio: number
  spin: number
}

/**
 * The film, in seconds, with a hard cut between shots. Every shot moves slowly; the studio's
 * softboxes turn faster than the camera, so that a glint runs along the glossy edges.
 */
export const FILM: readonly (readonly Key[])[] = [
  // out of the dark, seen past the left grip
  [
    { at: 0, target: [6, -8, -4], turn: -50, lift: 8, roll: 34, height: 214, studio: 0, spin: -90 },
    {
      at: 1,
      target: [6, -8, -4],
      turn: -46,
      lift: 8,
      roll: 32,
      height: 208,
      studio: 0.5,
      spin: -52,
    },
    {
      at: 3.2,
      target: [5, -8, -4],
      turn: -36,
      lift: 8,
      roll: 27,
      height: 196,
      studio: 0.7,
      spin: 14,
    },
  ],
  // level with the face, light running over its upper edge
  [
    {
      at: 3.2,
      target: [0, 4, 6],
      turn: 8,
      lift: -72,
      roll: 4,
      height: 96,
      studio: 0.25,
      spin: 140,
    },
    { at: 5, target: [6, 4, 6], turn: 3, lift: -69, roll: 2, height: 88, studio: 0.5, spin: 200 },
  ],
  // the whole controller, tilted
  [
    {
      at: 5,
      target: [2, -6, -4],
      turn: 20,
      lift: -22,
      roll: -28,
      height: 168,
      studio: 0.5,
      spin: 24,
    },
    {
      at: 8.4,
      target: [4, -6, -4],
      turn: 12,
      lift: -16,
      roll: -24,
      height: 178,
      studio: 0.65,
      spin: 86,
    },
  ],
  // close on the guide button
  [
    {
      at: 8.4,
      target: [-2, 28, 6],
      turn: 16,
      lift: 12,
      roll: -46,
      height: 70,
      studio: 0.5,
      spin: -60,
    },
    {
      at: 10.2,
      target: [1, 28, 6],
      turn: 8,
      lift: 8,
      roll: -42,
      height: 62,
      studio: 0.75,
      spin: 30,
    },
  ],
  // over the right grip towards the buttons
  [
    {
      at: 10.2,
      target: [36, -6, 4],
      turn: 24,
      lift: -46,
      roll: 5,
      height: 70,
      studio: 0.45,
      spin: 16,
    },
    {
      at: 12.6,
      target: [33, -4, 4],
      turn: 14,
      lift: -40,
      roll: 3,
      height: 76,
      studio: 0.6,
      spin: 74,
    },
  ],
  // past the left stick
  [
    {
      at: 12.6,
      target: [-38, 14, 12],
      turn: -62,
      lift: -16,
      roll: -34,
      height: 44,
      studio: 0.5,
      spin: -70,
    },
    {
      at: 14.2,
      target: [-24, 14, 10],
      turn: -36,
      lift: -2,
      roll: -20,
      height: 70,
      studio: 0.7,
      spin: 12,
    },
  ],
  // the whole controller, turning to the front and coming to rest
  [
    {
      at: 14.2,
      target: [0, -4, -6],
      turn: 46,
      lift: -20,
      roll: 0,
      height: 250,
      studio: 0.2,
      spin: 120,
    },
    {
      at: 15.6,
      target: [0, -4, -5],
      turn: 14,
      lift: 0,
      roll: -2,
      height: 214,
      studio: 0.65,
      spin: 60,
    },
    {
      at: 17.4,
      target: [0, -4, -4],
      turn: -24,
      lift: 16,
      roll: -6,
      height: 160,
      studio: 1,
      spin: 0,
    },
  ],
]

export const FILM_LENGTH = 17.4

/** The guide button lights up in its own shot. */
export const LIGHTS_ON = { from: 8.9, to: 9.7 } as const

export const VIEW_POSES: Record<ModelView, Pose> = {
  hero: { target: [0, -4, -4], turn: -24, lift: 16, roll: -6, height: 150, width: 186 },
  front: { target: [0, -5, 0], turn: 0, lift: 0, height: 132, width: 180 },
  rear: { target: [0, -5, 0], turn: 180, lift: 0, height: 132, width: 180 },
  top: { target: [0, 0, -5], turn: 0, lift: 89, height: 100, width: 180 },
  bottom: { target: [0, 0, -5], turn: 0, lift: -89, height: 100, width: 208 },
  left: { target: [0, -5, -5], turn: -90, lift: 0, height: 132, width: 90 },
  right: { target: [0, -5, -5], turn: 90, lift: 0, height: 132, width: 90 },
  sticks: { target: [-38, 17, 12], turn: -34, lift: -30, height: 50, width: 60 },
  dpad: { target: [-20.3, -7, 12], turn: -20, lift: -28, height: 44, width: 54 },
  buttons: { target: [39.5, 17, 12], turn: 20, lift: -26, height: 46, width: 54 },
  guide: { target: [0, 26, 10], turn: 10, lift: 12, height: 44, width: 58 },
  triggers: { target: [38, 30, -16], turn: 146, lift: 30, height: 70, width: 78 },
  exploded: { target: [0, -2, 14], turn: 0, lift: -62, height: 174, width: 120 },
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

/** The camera and the light at a moment of the film. */
export function filmPose(time: number): Pose & Pick<Key, 'studio' | 'spin'> {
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
    studio: blend((key) => key.studio),
    spin: blend((key) => key.spin),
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
