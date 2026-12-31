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

/** `part` draws what has changed, on the toy itself; `character` draws the whole buddy on a board. */
export type DrawingKind = 'part' | 'character'

/** Frames, and degrees for `turn`. The timing charts are in DRAWING.md. */
export type Beat = {
  /** What was there before goes dark. The new look is put on when this is over. */
  cover: number
  guidesAt: number
  guides: number
  /** The lines inside run out a little later than the box. */
  guidesLater: number
  drawAt: number
  /** From one shape to the next. */
  stagger: number
  outline: number
  /** From the last outline to the light: just long enough to see the finished drawing. */
  look: number
  light: number
  /** How far it turns while it is drawn, which is what shows that the lines are solid. */
  turn: number
}

export const BEATS: Record<DrawingKind, Beat> = {
  part: {
    cover: 5,
    guidesAt: 2,
    guides: 10,
    guidesLater: 3,
    drawAt: 5,
    stagger: 2,
    outline: 14,
    look: 3,
    light: 14,
    turn: 0,
  },
  character: {
    cover: 6,
    guidesAt: 6,
    guides: 14,
    guidesLater: 5,
    drawAt: 13,
    stagger: 3,
    outline: 18,
    look: 5,
    light: 20,
    turn: 16,
  },
}

/** A drawing that another one waits for plays this much faster until it is done. */
export const HURRY = 3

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
