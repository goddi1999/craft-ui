import type { PartPose, Track } from './butterfly-bloom.types'

/*
 * The picture taken apart. Every place is in pixels of the whole picture, from its top left.
 * With every part flat, the parts lie exactly where they were cut out.
 */

export const PICTURE = { width: 2000, height: 1305 } as const
/** The thorax: what the butterfly tumbles about, and where the lines grow from. */
export const BODY = [1010, 480] as const

type Point = readonly [x: number, y: number]

export type Part = {
  name: string
  /** Where the cut-out lies: left, top, width, height. */
  rect: readonly [number, number, number, number]
  /** The part is held here, and rolls up from `tip` towards it. */
  hinge: Point
  tip: Point
  /** Rolls up from both ends towards the hinge, not only from the tip. */
  bothEnds?: boolean
  /** Stays in front of the wings, even while they are rolled up towards us. */
  front?: boolean
  /** What moves. Everything else lies flat. */
  tracks: Partial<Record<keyof PartPose, Track>>
  /** How far it breathes at rest, in radians of curl, and how late in the breath. */
  breath: readonly [amount: number, delay: number]
}

/** From back to front. */
export const PARTS: readonly Part[] = [
  {
    name: 'antennae',
    rect: [715, 94, 331, 288],
    hinge: [968, 385],
    tip: [900, 100],
    breath: [0.05, 0.9],
    tracks: {
      curl: [[1.5, 2.6], [1.8, 1.7], [2.3, 0.8], [2.9, 0.2], [3.5, 0]],
      scale: [[1.4, 0.15], [1.7, 0.42], [2.2, 0.62], [2.8, 0.88], [3.4, 1]],
    },
  },
  {
    name: 'foreL',
    rect: [0, 310, 999, 633],
    hinge: [955, 470],
    tip: [0, 690],
    breath: [0.05, 0],
    tracks: {
      scale: [[1.3, 1], [1.6, 1.06], [1.9, 1.1], [2.3, 1.06], [2.8, 1.015], [3.3, 1]],
      curl: [[1.15, 3.4], [1.35, 2.9], [1.5, 2.4], [1.65, 1.75], [1.8, 1.1], [2, 0.5], [2.4, 0.14], [3.1, 0]],
      fold: [[1.15, 0.7], [1.4, 0.5], [1.6, 0.2], [1.9, -0.08], [2.4, -0.03], [3, 0]],
      cup: [[1.15, 4], [1.4, 3], [1.6, 1.5], [1.8, 0.75], [2.1, 0.32], [2.7, 0.08], [3.2, 0]],
      twist: [[1.15, 1.1], [1.5, 0.7], [1.9, 0.2], [2.6, 0]],
      swing: [[1.2, 0.5], [1.45, 0.5], [1.65, 0.12], [1.85, -0.03], [2.3, -0.02], [3, 0]],
      crumple: [[1.15, 1], [1.5, 0.7], [1.9, 0.3], [2.5, 0.08], [3.2, 0]],
      tip: [[1.8, 1], [2.1, 0.7], [2.45, 0]],
    },
  },
  {
    name: 'foreR',
    rect: [1032, 0, 968, 735],
    hinge: [1075, 440],
    tip: [2000, 250],
    breath: [0.05, 0.12],
    tracks: {
      scale: [[1.3, 1], [1.6, 1.16], [1.9, 1.32], [2.2, 1.2], [2.8, 1.04], [3.3, 1]],
      curl: [[1.15, 3.8], [1.4, 3], [1.55, 2.4], [1.7, 1.8], [1.88, 1.15], [2.1, 0.55], [2.5, 0.16], [3.2, 0]],
      fold: [[1.15, 0.8], [1.45, 0.45], [1.65, 0.15], [1.95, -0.08], [2.5, -0.03], [3.1, 0]],
      cup: [[1.15, 4], [1.4, 3.1], [1.6, 1.7], [1.8, 0.85], [2.15, 0.35], [2.8, 0.08], [3.3, 0]],
      twist: [[1.15, -1.1], [1.5, -0.6], [1.9, -0.2], [2.7, 0]],
      swing: [[1.2, 0.2], [1.45, 0.12], [1.7, 0.02], [2, 0.02], [3, 0]],
      crumple: [[1.15, 1], [1.5, 0.7], [1.95, 0.3], [2.6, 0.08], [3.3, 0]],
      tip: [[1.9, 1], [2.3, 0.7], [2.8, 0]],
    },
  },
  {
    name: 'hindL',
    rect: [181, 511, 844, 727],
    hinge: [975, 530],
    tip: [330, 1140],
    breath: [0.07, 0.35],
    tracks: {
      curl: [[1.15, 2.2], [1.5, 1.6], [1.8, 1], [2.1, 0.6], [2.5, 0.28], [2.9, 0.1], [3.5, 0]],
      fold: [[1.15, 0.7], [1.5, 0.45], [1.8, 0.25], [2.2, 0.1], [2.7, 0.03], [3.3, 0]],
      cup: [[1.15, 4], [1.5, 3.3], [1.8, 2.3], [2.1, 1.35], [2.4, 0.7], [2.8, 0.24], [3.4, 0]],
      swing: [[1.2, 0.8], [1.6, 0.78], [1.85, 0.62], [2.05, 0.42], [2.3, 0.22], [2.7, 0.08], [3.4, 0]],
      scale: [[1.2, 0.7], [1.7, 0.74], [2, 0.82], [2.3, 0.91], [2.8, 0.98], [3.4, 1]],
      crumple: [[1.15, 1], [1.7, 0.75], [2.2, 0.35], [2.8, 0.08], [3.4, 0]],
    },
  },
  {
    name: 'hindR',
    rect: [1031, 432, 868, 708],
    hinge: [1080, 510],
    tip: [1780, 960],
    breath: [0.07, 0.47],
    tracks: {
      curl: [[1.15, 2.2], [1.5, 1.6], [1.85, 1.1], [2.2, 0.65], [2.6, 0.3], [3, 0.1], [3.6, 0]],
      fold: [[1.15, 0.7], [1.55, 0.45], [1.9, 0.28], [2.3, 0.12], [2.8, 0.03], [3.4, 0]],
      cup: [[1.15, 4], [1.5, 3.4], [1.85, 2.5], [2.15, 1.6], [2.45, 0.85], [2.9, 0.24], [3.5, 0]],
      swing: [[1.2, -1.05], [1.6, -1.05], [1.9, -0.95], [2.15, -0.72], [2.45, -0.4], [2.8, -0.15], [3.1, -0.04], [3.5, 0]],
      scale: [[1.2, 0.68], [1.8, 0.72], [2.2, 0.82], [2.6, 0.93], [3, 0.985], [3.5, 1]],
      crumple: [[1.15, 1], [1.7, 0.75], [2.2, 0.35], [2.9, 0.08], [3.5, 0]],
    },
  },
  {
    name: 'body',
    rect: [935, 372, 177, 430],
    hinge: [1010, 480],
    tip: [1080, 790],
    breath: [0, 0],
    tracks: {
      scale: [[1.2, 0.85], [1.7, 0.92], [2.2, 0.97], [2.8, 1]],
    },
  },
  {
    name: 'ribbon',
    rect: [48, 820, 1450, 485],
    hinge: [900, 950],
    tip: [60, 1230],
    bothEnds: true,
    front: true,
    breath: [0.05, 0.7],
    tracks: {
      draw: [[1.2, 0.62], [1.7, 0.55], [2, 0.42], [2.4, 0.2], [2.8, 0.06], [3.3, 0]],
      curl: [[1.2, 8], [1.8, 6.6], [2, 5.2], [2.2, 3.7], [2.45, 2.3], [2.7, 1.45], [3, 0.75], [3.3, 0.28], [3.7, 0]],
      cup: [[1.2, 1.6], [2, 1.2], [2.6, 0.5], [3.2, 0.1], [3.6, 0]],
      scale: [[1.2, 0.75], [1.8, 0.74], [2.2, 0.78], [2.6, 0.88], [3, 0.96], [3.5, 1]],
      swing: [[1.2, -0.6], [1.9, -0.34], [2.5, -0.1], [3.2, 0]],
      crumple: [[1.2, 0.6], [2.2, 0.3], [3, 0.05], [3.5, 0]],
    },
  },
]

const FLAT: PartPose = {
  fold: 0,
  curl: 0,
  cup: 0,
  twist: 0,
  swing: 0,
  scale: 1,
  crumple: 0,
  tip: 0,
  draw: 0,
}
export const flatPose = (): PartPose => ({ ...FLAT })
