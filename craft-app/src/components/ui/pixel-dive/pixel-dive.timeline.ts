import type { DiveEase, Track } from './pixel-dive.types'

/*
 * The sequence as key pictures, like the frames of a GIF: each says when it is reached and what it
 * shows. The frames between them are worked out, so any second can be drawn by itself.
 */

/** Seconds from the gathered objects to the dark at the end. */
export const DURATION = 6
/** The moment at which the screen shows the picture as it is. */
export const STILL_AT = 3.85
/** Seconds of dark, or of close-up, before a loop starts again. */
export const LOOP_HOLD = { dark: 0.35, lit: 2.4 }

/** 1 while the objects are one cluster on black, 0 when they lie as in the picture. */
export const GATHER: Track = [
  [0, 1],
  [0.95, 0.9],
  [1.6, 0.74],
  [2.2, 0.48],
  [2.7, 0.24],
  [3.2, 0.07],
  [3.7, 0],
]

/**
 * How far the camera has come, as the logarithm of the zoom: equal steps look equally fast. Measured
 * in the reference between every fourth frame. It gathers speed, cruises, then rushes in.
 */
const ZOOM: Track = [
  [3.85, 0],
  [4, 0.02],
  [4.13, 0.1],
  [4.27, 0.24],
  [4.4, 0.42],
  [4.53, 0.62],
  [4.67, 0.83],
  [4.8, 1.03],
  [4.93, 1.23],
  [5.07, 1.5],
  [5.2, 1.82],
  [5.33, 2.17],
  [5.47, 2.5],
  [5.53, 2.59],
  [5.6, 2.62],
  [5.8, 2.65],
  [6, 2.67],
]
const DIVE = { start: 3.9, end: 5.55, depth: 2.62, drift: 0.05 }

/** Light of the display, read off the brightness of the last frames. */
export const LIGHT: Track = [
  [5.5, 1],
  [5.6, 0.8],
  [5.67, 0.58],
  [5.73, 0.36],
  [5.8, 0.19],
  [5.87, 0.075],
  [5.93, 0.014],
  [6, 0],
]

/**
 * The value of a track at a second. It passes through every key without ever going past one
 * (monotone cubic), so a key is a real pose and the speed does not jump between two of them.
 */
export function sample(track: Track, second: number): number {
  const last = track.length - 1
  if (second <= track[0][0]) return track[0][1]
  if (second >= track[last][0]) return track[last][1]
  let index = 0
  while (second > track[index + 1][0]) index += 1

  const step = (i: number) => track[i + 1][0] - track[i][0]
  const slope = (i: number) => (track[i + 1][1] - track[i][1]) / step(i)
  const speedAt = (i: number) => {
    // it starts from rest and comes to rest
    if (i === 0 || i === last) return 0
    const [before, after] = [slope(i - 1), slope(i)]
    if (before * after <= 0) return 0
    const [near, far] = [2 * step(i) + step(i - 1), step(i) + 2 * step(i - 1)]
    return (near + far) / (near / before + far / after)
  }

  const width = step(index)
  const t = (second - track[index][0]) / width
  const [from, to] = [track[index][1], track[index + 1][1]]
  return (
    from * (1 + 2 * t) * (1 - t) ** 2 +
    to * t * t * (3 - 2 * t) +
    width * t * (1 - t) * (speedAt(index) * (1 - t) - speedAt(index + 1) * t)
  )
}

/** How many times larger the display is than at the start. */
export function zoomAt(second: number, ease?: DiveEase): number {
  if (!ease) return Math.exp(sample(ZOOM, second))
  const progress = Math.min(Math.max((second - DIVE.start) / (DIVE.end - DIVE.start), 0), 1)
  const after = Math.max(second - DIVE.end, 0) / (DURATION - DIVE.end)
  return Math.exp(ease(progress) * DIVE.depth + after * DIVE.drift)
}
