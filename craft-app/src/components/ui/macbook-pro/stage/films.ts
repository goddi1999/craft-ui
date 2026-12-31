import type { Dimensions } from '../geometry/dimensions'
import type { MacBookFilm } from '../macbook-pro.types'
import { type Pose, poseFrom, SIDES } from './pose'
import { VIEWS, type ViewSpec } from './views'

type FilmKey = {
  /** Seconds from the start of the film. */
  at: number
  pose: ViewSpec
}

/**
 * Apple's camera, solved from the edges of the lid in their film: `lift` in degrees, `zoom`, and
 * the point of the display it looks at, in shares of the depth from the hinge. It is one unbroken
 * orbit. It leaves slowly, is fastest at 1.25 s, and takes two seconds to settle.
 */
const ORBIT = [
  [0, 0.3, 0.755, 0.27],
  [0.4, 1.8, 0.758, 0.28],
  [0.63, 5, 0.767, 0.29],
  [0.8, 11.5, 0.782, 0.31],
  [1, 22, 0.808, 0.34],
  [1.1, 28.9, 0.841, 0.35],
  [1.2, 36.4, 0.892, 0.36],
  [1.3, 42.7, 0.954, 0.38],
  [1.4, 47.1, 1.006, 0.38],
  [1.6, 52.9, 1.07, 0.38],
  [1.8, 56.6, 1.11, 0.39],
  [2.1, 60.5, 1.144, 0.39],
  [2.7, 64.7, 1.18, 0.34],
  [3.7, 66.3, 1.196, 0.28],
  [5, 66.5, 1.196, 0.27],
] as const

const onDisplay =
  (share: number): ViewSpec['focus'] =>
  (d, onLid) =>
    onLid(0, d.depth * share)

const orbit = ORBIT.map(([at, lift, zoom, share]): FilmKey => ({
  at,
  pose: { turn: 0, lift, zoom, lid: 98, studio: 0, focus: onDisplay(share) },
}))

const onSlab: ViewSpec['focus'] = (d) => [0, d.height / 2, 0]
const onMiddle: ViewSpec['focus'] = (d) => [0, d.depth * 0.3, -d.depth * 0.1]
const asleep = { screen: 0, keys: 0 }

/**
 * The closed notebook is seen low from one end. It turns half round while the lid opens a little
 * too far and settles. The keys light up, then the display. The camera comes to the front, and
 * the lid closes.
 */
const reveal: readonly FilmKey[] = [
  {
    at: 0,
    pose: { turn: 208, lift: 5, zoom: 1, lid: 0, studio: 0.85, ...asleep, focus: onSlab },
  },
  {
    at: 1,
    pose: { turn: 206, lift: 5.5, zoom: 1.02, lid: 0, studio: 0.85, ...asleep, focus: onSlab },
  },
  {
    at: 3.4,
    pose: { turn: 30, lift: 23, zoom: 1.2, lid: 109, studio: 0.5, ...asleep, focus: onMiddle },
  },
  {
    at: 4,
    pose: { turn: 26, lift: 24, zoom: 1.21, lid: 102, studio: 0.5, ...asleep, focus: onMiddle },
  },
  {
    at: 4.8,
    pose: { turn: 23, lift: 24, zoom: 1.22, lid: 102, studio: 0.3, screen: 0, focus: onMiddle },
  },
  {
    at: 5.7,
    pose: { turn: 19, lift: 23.5, zoom: 1.24, lid: 102, studio: 0, focus: onMiddle },
  },
  { at: 7.2, pose: VIEWS.hero },
  { at: 8.4, pose: { ...VIEWS.hero, zoom: 1.25 } },
  { at: 10.3, pose: { turn: 0, lift: 10, zoom: 1.15, lid: 0, studio: 0.4, focus: onSlab } },
  { at: 11.2, pose: { turn: 0, lift: 10, zoom: 1.15, lid: 0, studio: 0.4, focus: onSlab } },
]

type Film = {
  seconds: number
  /** The steps of the film by name, for a player. */
  chapters: { label: string; start: number }[]
  keys: readonly FilmKey[]
}

export const FILMS: Record<MacBookFilm, Film> = {
  film: {
    seconds: 7,
    chapters: [
      { label: 'Front', start: 0 },
      { label: 'Rise', start: 0.6 },
      { label: 'Over the keys', start: 1.3 },
      { label: 'Settle', start: 2.1 },
      { label: 'Look down', start: 3.7 },
      // not in Apple's film, which cuts here: back to the first picture, so it can start over
      { label: 'Return', start: 5 },
    ],
    keys: [...orbit, { at: 7, pose: orbit[0].pose }],
  },
  reveal: {
    seconds: 11.2,
    chapters: [
      { label: 'Closed', start: 0 },
      { label: 'Turn and open', start: 1 },
      { label: 'Keys light up', start: 4 },
      { label: 'Display on', start: 4.8 },
      { label: 'Front', start: 5.7 },
      { label: 'Close', start: 8.4 },
    ],
    keys: reveal,
  },
}

type Curve = (time: number) => number

/**
 * A smooth line through values at given times. It has no corner in speed at any key, never
 * overshoots them, and stands still where it turns back.
 */
function smoothLine(times: readonly number[], values: readonly number[]): Curve {
  const last = times.length - 1
  const slopes = times.slice(1).map((time, i) => (values[i + 1] - values[i]) / (time - times[i]))
  const speeds = times.map((_, i) => {
    if (i === 0 || i === last || slopes[i - 1] * slopes[i] <= 0) return 0
    return (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i])
  })
  return (time) => {
    if (time <= times[0]) return values[0]
    if (time >= times[last]) return values[last]
    const i = times.findIndex((end) => end > time) - 1
    const span = times[i + 1] - times[i]
    const p = (time - times[i]) / span
    const q = 1 - p
    return (
      values[i] * q * q * (1 + 2 * p) +
      values[i + 1] * p * p * (1 + 2 * q) +
      span * p * q * (speeds[i] * q - speeds[i + 1] * p)
    )
  }
}

/** Where the camera, the lid and the light are at any second of a film. */
export function filmPath(name: MacBookFilm, d: Dimensions): (time: number) => Pose {
  const { keys } = FILMS[name]
  const times = keys.map(({ at }) => at)
  const poses = keys.map(({ pose }) => poseFrom(pose, d))
  const lines = SIDES.map(
    (side) =>
      [
        side,
        smoothLine(
          times,
          poses.map((pose) => pose[side]),
        ),
      ] as const,
  )
  return (time) => Object.fromEntries(lines.map(([side, line]) => [side, line(time)])) as Pose
}
