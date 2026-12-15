import type { HandGesture } from '../particle-hand.types'

import type { HandPose } from './hand-rig'

type Direction = readonly [x: number, y: number, z: number]

export type Gesture = {
  pose: HandPose
  /** Where the fingers and the back of the hand point, with +z towards the viewer. */
  view: { fingers: Direction; back: Direction }
}

const FIST = {
  index: [82, 98, 55, 0],
  middle: [82, 100, 55, 0],
  ring: [82, 100, 55, 0],
  pinky: [80, 96, 52, 0],
} as const

export const GESTURES: Record<HandGesture, Gesture> = {
  point: {
    pose: { ...FIST, wrist: [0, 0], thumb: [8, 6, 0, 0, -6], index: [2, 4, 3, 1] },
    view: { fingers: [0.04, 1, 0], back: [0.1, 0, 1] },
  },
  open: {
    pose: {
      wrist: [0, -14],
      thumb: [6, 2, 0, 0, -8],
      index: [4, 5, 4, 2],
      middle: [2, 4, 3, 0],
      ring: [4, 5, 4, 1],
      pinky: [8, 6, 5, 19],
    },
    view: { fingers: [0, 1, 0], back: [0.08, 0, 1] },
  },
  offer: {
    pose: {
      wrist: [0, 10],
      thumb: [14, 16, 0, 4, -8],
      index: [14, 8, 6, 4],
      middle: [16, 10, 8, 3],
      ring: [18, 12, 8, 4],
      pinky: [20, 14, 10, 8],
    },
    view: { fingers: [0.86, 0.36, 0.28], back: [-0.3, 0, 1] },
  },
  two: {
    pose: {
      ...FIST,
      wrist: [0, 0],
      thumb: [8, 4, 0, 0, -6],
      index: [3, 4, 3, 1],
      middle: [2, 4, 3, 0],
    },
    view: { fingers: [0.04, 1, 0], back: [0.1, 0, 1] },
  },
  touch: {
    pose: {
      wrist: [26, 0],
      thumb: [42, 22, 6, 8, 6],
      index: [12, 10, 6, 2],
      middle: [44, 30, 16, 2],
      ring: [56, 34, 18, 2],
      pinky: [60, 36, 20, 5],
    },
    view: { fingers: [-0.95, -0.2, 0.2], back: [-0.15, 0.95, 0.3] },
  },
  aim: {
    pose: {
      ...FIST,
      wrist: [8, 0],
      thumb: [66, 4, 0, 2, -4],
      index: [4, 5, 3, 1],
      middle: [66, 92, 45, 0],
    },
    view: { fingers: [-0.72, 0.7, 0], back: [0.66, 0.7, 0.28] },
  },
  reach: {
    pose: {
      wrist: [-12, 0],
      thumb: [48, 6, 0, 6, 4],
      index: [18, 26, 16, 5],
      middle: [34, 34, 22, 2],
      ring: [44, 42, 26, 3],
      pinky: [48, 46, 28, 8],
    },
    view: { fingers: [0.3, 0.95, 0.05], back: [0.8, -0.25, 0.42] },
  },
  pinch: {
    pose: {
      ...FIST,
      wrist: [4, 0],
      thumb: [34, 0, -4, 8, 16],
      index: [26, 58, 40, 2],
    },
    view: { fingers: [0, 1, 0], back: [0.72, 0, 0.7] },
  },
}

/** The hand of the pair: like `touch`, reaching straight for the other one. */
export const PAIR_POSE: HandPose = {
  wrist: [0, 0],
  thumb: [26, 14, 4, 8, 6],
  index: [4, 6, 4, 0],
  middle: [28, 32, 18, 1],
  ring: [42, 34, 20, 2],
  pinky: [54, 36, 20, 4],
}
