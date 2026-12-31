import type { Track } from './butterfly-bloom.types'

/*
 * The sequence as key pictures, like the frames of a GIF: each says when it is reached and what it
 * shows. Unlike a GIF, the frames between them are worked out, so it is smooth at any refresh rate,
 * and any second can be drawn by itself. The times are read off the reference, 114 frames at 30 fps.
 */

/** Seconds from the closed panel to the picture at rest. */
export const DURATION = 3.8
/** Seconds the last picture stands before a loop starts again. */
export const LOOP_HOLD = 2.4

/** The panel and everything that is not a part of the butterfly. */
export const SCENE_TRACKS = {
  /** Degrees between the panel and the floor it lies on. */
  lid: [
    [0, 0],
    [0.7, 0],
    [0.93, 1.2],
    [1.1, 4.5],
    [1.2, 13.6],
    [1.3, 32],
    [1.4, 52],
    [1.5, 70],
    [1.6, 86],
    [1.7, 92],
    [1.85, 94.5],
    [2.1, 95],
  ],
  /** Light of the display. */
  power: [
    [0.8, 0],
    [1.05, 0.75],
    [1.35, 1],
  ],
  /** Light along the front edge: bright while it is all there is to see. */
  rim: [
    [0, 0.3],
    [0.75, 0.42],
    [1.05, 1],
    [1.35, 0.7],
    [1.75, 0.2],
    [2.4, 0.13],
  ],
  /** Green light behind the bud, which goes out before the ground lights up. */
  glow: [
    [0.8, 1],
    [1.3, 0.85],
    [1.5, 0.3],
    [1.7, 0.08],
    [2.1, 0],
  ],
  /** The ground of the picture, from near black to its own colours. */
  ground: [
    [1.7, 0],
    [1.9, 0.1],
    [2.1, 0.42],
    [2.35, 0.75],
    [2.8, 0.94],
    [3.3, 1],
  ],
  /** How far the lines have grown out from the butterfly. */
  field: [
    [1.4, 0],
    [1.7, 0.2],
    [2, 0.42],
    [2.4, 0.66],
    [3, 0.9],
    [3.5, 1],
  ],
  /** Pink and amber in the lower corners, last of all. */
  warm: [
    [2.2, 0],
    [2.6, 0.45],
    [3, 0.88],
    [3.4, 1],
  ],
  // the whole butterfly: it tumbles up out of the lower middle, then grows past the edges
  shiftX: [
    [1.1, 0.02],
    [1.3, 0],
    [1.5, -0.09],
    [1.7, -0.08],
    [2, -0.045],
    [2.6, -0.02],
    [3.4, 0],
  ],
  shiftY: [
    [1.1, -0.42],
    [1.3, -0.36],
    [1.5, -0.2],
    [1.7, -0.1],
    [2, -0.045],
    [2.6, -0.02],
    [3.4, 0],
  ],
  size: [
    [1.1, 1.12],
    [1.4, 1.06],
    [1.6, 0.97],
    [1.8, 0.9],
    [2.1, 0.92],
    [2.6, 0.965],
    [3.1, 0.99],
    [3.7, 1],
  ],
  roll: [
    [1.1, -0.3],
    [1.35, -0.1],
    [1.55, 0.16],
    [1.8, 0.1],
    [2.2, 0.03],
    [3, 0],
  ],
  pitch: [
    [1.1, -0.9],
    [1.35, -0.6],
    [1.6, -0.24],
    [1.9, -0.06],
    [2.4, 0],
  ],
} satisfies Record<string, Track>

export type ScenePose = Record<keyof typeof SCENE_TRACKS, number>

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

/** Every track of a set at one second. */
export function sampleAll<Name extends string>(
  tracks: Record<Name, Track>,
  second: number,
): Record<Name, number> {
  const pose = {} as Record<Name, number>
  for (const name in tracks) pose[name] = sample(tracks[name], second)
  return pose
}
