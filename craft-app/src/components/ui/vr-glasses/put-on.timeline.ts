import type { Sight } from './vr-glasses.types'

/*
 * The whole animation as a function of time, so that any frame can be drawn on its own.
 *
 * 0.0  wind-up, then one and a half turns until the inside faces you
 * 1.4  the film starts: small and low, then up to the eyes, faster and faster
 * 1.8  the lenses light up from their middle
 * 1.9  the browser is there, small, in the lenses only
 * 2.0  the edge of the frame sweeps past the face
 * 2.4  only the dark inside is left around them
 * 2.6  the two pictures become one, the browser opens to its size
 * 2.8  the frame has left the view, everything settles
 */
const TURN = 1.4
/** Length of the film from there on: the first two seconds of the reference. */
const FILM = 2

export const PUT_ON_SECONDS = TURN + FILM
export const SPIN_SECONDS = 1.3

const { PI, abs, cos, exp, max, min, sin } = Math

export const clamp = (value: number, low = 0, high = 1) => min(high, max(low, value))
export const mix = (from: number, to: number, share: number) => from + (to - from) * share
/** 0 before `start`, 1 after `end`, at rest at both. */
export const smooth = (time: number, start: number, end: number) => {
  const share = clamp((time - start) / (end - start))
  return share * share * (3 - 2 * share)
}

/** The CSS `cubic-bezier`, solved by halving. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
  return (x: number) => {
    let low = 0
    let high = 1
    for (let step = 0; step < 24; step++) {
      const middle = (low + high) / 2
      if (at(x1, x2, middle) < x) low = middle
      else high = middle
    }
    return at(y1, y2, (low + high) / 2)
  }
}

type Key = readonly [time: number, value: number]

/** Through every key with a smooth speed, and never past one (Fritsch and Carlson). */
function curve(keys: readonly Key[]) {
  const slopes = keys
    .slice(1)
    .map(([time, value], index) => (value - keys[index][1]) / (time - keys[index][0]))
  const tangents = keys.map((_, index) => {
    const before = slopes[index - 1]
    const after = slopes[index]
    if (before === undefined) return after
    if (after === undefined) return before
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
  return (time: number) => {
    if (time <= keys[0][0]) return keys[0][1]
    const next = keys.findIndex(([at]) => at > time)
    if (next < 0) return keys[keys.length - 1][1]
    const [startTime, start] = keys[next - 1]
    const [endTime, end] = keys[next]
    const length = endTime - startTime
    const t = (time - startTime) / length
    return (
      start * (1 + 2 * t) * (1 - t) ** 2 +
      tangents[next - 1] * length * t * (1 - t) ** 2 +
      end * t * t * (3 - 2 * t) +
      tangents[next] * length * t * t * (t - 1)
    )
  }
}

/** Measured in the film: half the distance between the lenses, as a share of the picture. */
const lensGap = curve([
  [0, 0.048],
  [0.2, 0.057],
  [0.4, 0.071],
  [0.6, 0.097],
  [0.8, 0.139],
  [1, 0.186],
  [1.1, 0.223],
  [1.2, 0.25],
  [1.4, 0.27],
])
/** Radius of a lens once it is all you see. Before that it follows from the model. */
const lensRadius = curve([
  [1, 0.1],
  [1.1, 0.152],
  [1.167, 0.207],
  [1.2, 0.25],
  [1.233, 0.3],
  [1.267, 0.38],
  [1.3, 0.48],
  [1.333, 0.68],
  [1.367, 1.05],
  [1.42, 1.7],
])
/** The edge nearest to the eye grows faster than the lenses: its size against the frame. */
const shellSize = curve([
  // hidden behind the frame until it is solid
  [0.46, 0.88],
  [0.6, 1.25],
  [0.7, 1.6],
  [0.8, 2.2],
  [0.9, 3.2],
  [1, 5],
  [1.1, 9],
])
/** How far the lenses are under the middle, as a share of the height. */
const drop = curve([
  [0, 0.2],
  [0.4, 0.07],
  [0.6, 0.045],
  [1, 0.03],
  [1.2, 0],
])

const WIND_UP = 0.2
const turnEase = bezier(0.42, 0, 0.18, 1)

/** 0 to 1 with a small step back before it, as a hand does it. */
export function windUpTurn(share: number, back = 0.045) {
  if (share < WIND_UP) return -back * smooth(share, 0, WIND_UP)
  return mix(-back, 1, turnEase((share - WIND_UP) / (1 - WIND_UP)))
}

/** Turned to three quarters, so that the front and one arm read at once. */
const SHOW = { yaw: -0.42, pitch: -0.02, gap: 0.142, focus: 2.4 }
const POV_FOCUS = 0.72
/** Held low, the arms come up past the face. */
const HELD = -0.36

export type GlassesPose = {
  yaw: number
  pitch: number
  roll: number
  /** Half the distance between the lenses, as a share of the picture. Says how near they are. */
  gap: number
  /** Down from the middle, as a share of the height. */
  drop: number
  /** Focal length as a share of the picture: long for the product, wide for the eye. */
  focus: number
  /** 0 turns around the middle of the glasses, 1 around the lenses. */
  pivot: number
  /** 0 to 1: the lenses light up. */
  wake: number
  /** 0 to 1: the dark inside of the frame takes over from the model. */
  shell: number
  /** Size of that inside against the frame. It grows past the edges of the view. */
  shellSize: number
  /** Radius of the lenses in the closed view. `null` until it stops following the model. */
  radius: number | null
}

export function poseAt(time: number): GlassesPose {
  const turned = windUpTurn(clamp(time / TURN))
  /** From the product to the start of the film, under cover of the turn. */
  const away = smooth(time, TURN * 0.3, TURN)
  const film = time - TURN
  return {
    yaw: mix(SHOW.yaw, PI * 3, turned),
    pitch: film < 0 ? mix(SHOW.pitch, HELD, away) : mix(HELD, 0, smooth(film, 0, 0.85)),
    roll: 0.1 * sin(PI * smooth(time, 0.1, TURN)) + 0.05 * away * (1 - smooth(film, 0, 0.9)),
    gap: film < 0 ? mix(SHOW.gap, lensGap(0), away) : lensGap(film),
    drop: film < 0 ? drop(0) * away : drop(film),
    focus: mix(SHOW.focus, POV_FOCUS, away),
    pivot: away,
    wake: clamp((film - 0.38) / 0.34),
    shell: smooth(film, 0.36, 0.46),
    shellSize: shellSize(film),
    radius: film < 1 ? null : lensRadius(film),
  }
}

/** Seconds of the film at which the browser is first seen, small, in the lenses. */
const HINT = 0.5
/** It opens: the two pictures have just met. */
const POP = 1.2
/** How far it has come by then. */
const HINTED = 0.3

/** Swings in with one small overshoot. */
const spring = (since: number) =>
  since <= 0 ? 0 : 1 - exp(-7.5 * since) * (cos(9 * since) + (7.5 / 9) * sin(9 * since))

export function sightAt(time: number): Sight {
  const film = time - TURN
  const hint = HINTED * smooth(film, HINT, POP)
  const isOver = time >= PUT_ON_SECONDS
  return {
    // the eye is on the glasses until it looks through them
    blur: mix(mix(3, 9, smooth(film, 0.2, 0.8)), 0, smooth(film, 0.9, 1.35)),
    zoom: mix(1.07, 1, 1 - (1 - clamp((film - 0.9) / 1.1)) ** 3),
    pop: isOver ? 1 : mix(hint, 1, spring(film - POP)),
    popOpacity: clamp((film - HINT) / 0.3),
  }
}

/** How fast the glasses turn, for the parts that lag behind. */
export const turnSpeed = (pose: (time: number) => number, time: number) => {
  const step = 1 / 120
  const speed = (pose(time + step) - pose(time - step)) / (2 * step)
  return abs(speed) < 1e-3 ? 0 : speed
}
