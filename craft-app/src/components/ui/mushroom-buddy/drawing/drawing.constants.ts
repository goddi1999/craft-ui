/*
 * The buddy drawn like a logo on a drawing board: the same steps, inks and rhythm as `LogoBlueprint`,
 * written down here again so that this folder stands on its own.
 */

/** Height of the drawing board in its own units. Widths and lengths below are written for it. */
export const BOARD = 540

export const DRAWING_INKS = {
  ground: '#0b0c0d',
  shape: '#fbfcfa',
  line: '#8b9092',
  light: '#dfe6e6',
} as const

export const DRAWING_FPS = 30

/** Frames. */
export const BEAT = {
  /** The board comes over the toy. */
  board: 6,
  guides: 14,
  /** The lines inside run out a little later than the box. */
  guidesLater: 5,
  drawAt: 8,
  stagger: 3,
  outline: 18,
  /** From the last outline to the light: just long enough to see the finished drawing. */
  look: 5,
  light: 20,
} as const

/** Degrees that the buddy turns while it is drawn, which is what shows that the lines are solid. */
export const DRAWING_TURN = 16

/** Seconds, where nothing may move: the finished drawing comes, stands and goes. */
export const STILL = { fade: 0.2, hold: 1.8 } as const

/** Side of a point and the least space between two of them. A small picture has no room for points. */
export const POINT = { side: 6.4, apart: 17, leastPicture: 120 } as const

/** Bars of light, one in the other. */
export const LIGHT_BARS = [
  { width: 42, opacity: 0.18 },
  { width: 31, opacity: 0.3 },
  { width: 19, opacity: 0.5 },
] as const
