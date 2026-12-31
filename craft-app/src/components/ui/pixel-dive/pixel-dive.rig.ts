/** The picture the objects were cut from, in pixels. Every place in this file is a pixel in it. */
export const PICTURE = { width: 2000, height: 1305 }

/** Where the dive ends: between the dark hollows and the tip of the silver claw. */
export const FOCUS = [800, 640] as const

type Place = readonly [x: number, y: number]

export type Cut = {
  name: string
  /** Where the cut-out lies in the picture: left, top, width, height. */
  rect: readonly [number, number, number, number]
  /** Nearer objects grow faster in the dive. 0 lies on the display. */
  depth: number
  /** Seconds it leaves the cluster after the first ones. */
  delay: number
  /** How it sits in the cluster. Turns are in radians. */
  start: { at: Place; scale: number; roll: number; yaw: number; pitch: number }
}

/** From back to front. */
export const CUTS: Cut[] = [
  {
    name: 'orangeTop',
    rect: [1189, 0, 767, 898],
    depth: 0,
    delay: 0.1,
    start: { at: [1230, 370], scale: 0.84, roll: 0.4, yaw: -0.5, pitch: 0.3 },
  },
  {
    name: 'teal',
    rect: [0, 265, 606, 1040],
    depth: 0,
    delay: 0,
    start: { at: [600, 690], scale: 0.68, roll: -0.2, yaw: 0.6, pitch: 0 },
  },
  {
    name: 'pink',
    rect: [429, 0, 1023, 1069],
    depth: 0,
    delay: 0.14,
    start: { at: [930, 570], scale: 0.76, roll: 0.2, yaw: 0.35, pitch: 0.2 },
  },
  {
    name: 'fur',
    rect: [915, 120, 378, 598],
    depth: 0.015,
    delay: 0.18,
    start: { at: [1090, 500], scale: 0.8, roll: 0.4, yaw: -0.3, pitch: 0 },
  },
  {
    name: 'orangeBody',
    rect: [1372, 176, 628, 836],
    depth: 0.03,
    delay: 0.05,
    start: { at: [1290, 730], scale: 0.78, roll: 0.15, yaw: -0.55, pitch: 0 },
  },
  {
    name: 'tube',
    rect: [0, 0, 914, 585],
    depth: 0.04,
    delay: 0,
    start: { at: [690, 430], scale: 0.66, roll: 0.3, yaw: 0.5, pitch: 0.2 },
  },
  {
    name: 'maroon',
    rect: [277, 943, 338, 362],
    depth: 0.03,
    delay: 0.04,
    start: { at: [640, 960], scale: 0.8, roll: 0.3, yaw: 0.4, pitch: 0 },
  },
  {
    name: 'claw',
    rect: [702, 561, 759, 536],
    depth: 0.05,
    delay: 0.12,
    start: { at: [1010, 810], scale: 0.8, roll: -0.25, yaw: 0.4, pitch: 0.2 },
  },
  {
    name: 'bubble',
    rect: [489, 848, 813, 457],
    depth: 0.08,
    delay: 0.08,
    start: { at: [880, 1000], scale: 0.68, roll: 0.25, yaw: 0.3, pitch: -0.3 },
  },
  {
    name: 'orb',
    rect: [1160, 785, 840, 520],
    depth: 0.09,
    delay: 0.02,
    start: { at: [1240, 980], scale: 0.66, roll: -0.2, yaw: -0.4, pitch: -0.3 },
  },
]
