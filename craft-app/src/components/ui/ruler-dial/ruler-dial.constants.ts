export const MIN = 1
export const MAX = 60
export const DIGITS = 2
export const MOMENTUM = 1

export const WIDTH = 360
export const HEIGHT = 190
export const CENTER = WIDTH / 2

/** Px between two ticks. */
export const TICK_GAP = 12.8
/** Px from the top to the foot of the ticks, and the height of the tallest one. */
export const TICK_BASE = 132
export const TICK_HEIGHT = 44
/** How much shorter each tick away from the needle is. */
export const TICK_SHRINK = 0.057
/** Ticks drawn on each side, and how far out they start to fade. */
export const REACH = 14
export const FADE_FROM = 10

/** Seconds of travel a flick is worth, before `momentum`. */
export const GLIDE = 0.22
/** Most ticks one flick can carry on for, before `momentum`. */
export const MAX_GLIDE = 15
/** How much the ruler resists past either end. */
export const RUBBER = 0.35
/** Px the pointer may wander and still count as a click. */
export const CLICK_SLOP = 4
/** Values that Page Up and Page Down move by. */
export const PAGE = 10

export const SETTLE = { type: 'spring', stiffness: 210, damping: 25 } as const
export const DIGIT_ROLL = { duration: 0.22, ease: [0.23, 1, 0.32, 1] } as const
export const INSTANT = { duration: 0 } as const

/** The needle, drawn around x = 0: a soft pill that flares into a thin line. */
export const NEEDLE_PATH =
  'M-8 0H8C28 0 36 8 36 22.5C36 37 28 44 10 44.6C5 44.8 3 47 3 52V163A3 3 0 0 1-3 163V52C-3 47-5 44.8-10 44.6C-28 44-36 37-36 22.5C-36 8-28 0-8 0Z'
