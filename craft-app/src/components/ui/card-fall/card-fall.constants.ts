import type { Station } from './card-fall.types'

/** Cards on each side of the headline, and all cards that fly: both sides and the word. */
export const PAIRS = 8
export const FLYING = PAIRS * 2 + 1
/** One more, so that the last row of three is full. */
export const MIN_CARDS = FLYING + 1

/**
 * The stations of a column, nearest first. A drifting card passes one after the other: it comes
 * in from outside at the first and has faded out at the last. x is measured from the side edge.
 */
export const EDGE_STATIONS: readonly Station[] = [
  [-238, 1.142, 424],
  [190, 0.853, 316],
  [200, 0.626, 208],
  [210, 0.471, 138],
  [204, 0.365, 92],
  [186, 0.29, 60],
  [158, 0.237, 38],
  [122, 0.2, 23],
  [84, 0.178, 10],
]
/** The same for a narrow stage under the text. x is measured from the middle. */
export const MIDDLE_STATIONS: readonly Station[] = [
  [245, 1.46, 222],
  [109, 0.8, 152],
  [87, 0.52, 100],
  [65, 0.332, 66],
  [46, 0.21, 43],
  [31, 0.13, 28],
  [20, 0.077, 18],
  [12, 0.041, 11],
  [6, 0.02, 5],
]

/** The stage the edge stations are drawn for, and the width from which they are used. */
export const STAGE_WIDTH = 1200
export const STAGE_HEIGHT = 827
export const WIDE_FROM = 640

/** Where the pair at each station lands in a grid of three columns: [left card, right card]. */
export const PAIR_SLOTS: readonly (readonly [number, number])[] = [
  [0, 2],
  [3, 5],
  [4, 7],
  [6, 8],
  [9, 11],
  [10, 13],
  [12, 14],
  [15, 16],
]

/** Pixels of scroll that start the flight; share of the opening above which it plays back. */
export const LAUNCH_AT = 8
export const RETURN_AT = 0.5

/** Milliseconds between one grid place and the next, once scrolled far enough and before that. */
export const STAGGER_MS = 35
export const SLOW_STAGGER_MS = 70
export const STAGGER_SCROLL = 15
/** The way back is this much shorter, and so is its stagger. */
export const RETURN_PACE = 0.66
export const RETURN_STAGGER_MS = 16.5

export const WORD_FLIGHT_MS = 1122
export const FLIGHT_MS = 1120
export const FLIGHT_STEP_MS = 50
export const MAX_FLIGHT_MS = 1370
export const SETTLE_MS = 600

/** Depth from which the nearest pair shows; closer than this it is still outside. */
export const ENTER_AT = 0.09
/** A repeated picture takes the one this many places back, so that it is never next to itself. */
export const REPEAT_GAP = 8

/** One station further takes this long; starting and stopping eases over DRIFT_EASE_MS. */
export const DRIFT_STEP_MS = 2400
export const DRIFT_EASE_MS = 300

export const BOW = 0.082
export const WORD_LEAN = -10

/** Parts of the word's flight: [from, to] of its progress. */
export const PANEL_IN = [0, 0.142] as const
export const WORD_OUT = [0.337, 0.48] as const
export const PANEL_OUT = [0.5, 0.714] as const
