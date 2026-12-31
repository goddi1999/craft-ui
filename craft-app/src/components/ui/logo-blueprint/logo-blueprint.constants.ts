import type { BlueprintFill, BlueprintShow } from './logo-blueprint.types'

/** Everything is written for a stage of 960 × 540, half the size of the film. */
export const HALF_STAGE = { width: 960, height: 540 } as const
/** The largest box a logo may fill. */
export const FIT = { width: 740, height: 290 } as const

/** The colours on the stage. `LogoBlueprint` sets these variables from its theme. */
export const INKS = {
  ground: 'var(--blueprint-ground)',
  shape: 'var(--blueprint-shape)',
  line: 'var(--blueprint-line)',
  light: 'var(--blueprint-light)',
} as const

/** Shapes that are drawn and filled together. */
export type Pass = {
  /** Frame of the first outline, frames between two outlines. */
  drawAt: number
  stagger: number
  /** Light runs over the stage from this frame on. */
  lightAt: number
  /** The first and the last grain of sand leave the pile. */
  pour?: { from: number; to: number }
}

export type Plan = {
  mark: Pass
  word?: Pass
  /** The camera pulls back from the mark to the whole logo. Left out, it stands still. */
  pullAt?: number
  linesOutAt: number
  end: number
}

/** Frames at 30 per second. */
export const PLANS: Record<BlueprintFill, Record<BlueprintShow, Plan>> = {
  light: {
    film: {
      mark: { drawAt: 8, stagger: 4, lightAt: 36 },
      pullAt: 58,
      word: { drawAt: 74, stagger: 1.6, lightAt: 110 },
      linesOutAt: 128,
      end: 168,
    },
    mark: { mark: { drawAt: 8, stagger: 4, lightAt: 36 }, linesOutAt: 56, end: 92 },
    word: {
      mark: { drawAt: 8, stagger: 2, lightAt: 58 },
      word: { drawAt: 14, stagger: 2, lightAt: 58 },
      linesOutAt: 76,
      end: 116,
    },
  },
  // the same steps with one more between the outline and the light, so everything after it is later
  sand: {
    film: {
      mark: { drawAt: 8, stagger: 4, lightAt: 80, pour: { from: 24, to: 58 } },
      pullAt: 102,
      word: { drawAt: 114, stagger: 1.6, lightAt: 206, pour: { from: 126, to: 184 } },
      linesOutAt: 222,
      end: 266,
    },
    mark: {
      mark: { drawAt: 8, stagger: 4, lightAt: 80, pour: { from: 24, to: 58 } },
      linesOutAt: 98,
      end: 138,
    },
    word: {
      mark: { drawAt: 8, stagger: 2, lightAt: 116, pour: { from: 22, to: 40 } },
      word: { drawAt: 14, stagger: 2, lightAt: 116, pour: { from: 30, to: 94 } },
      linesOutAt: 132,
      end: 176,
    },
  },
}

/** The sand. Sizes are for a stage of 960 × 540, times are frames. */
export const SAND = {
  /** Finer than in `VoiceSand`, because a letter is only a few grains wide. */
  cell: { glyph: { x: 4.1, y: 6 }, dot: { x: 3.7, y: 3.7 }, tile: { x: 3.7, y: 3.7 } },
  pileHeight: 118,
  pileIn: 16,
  /** The pile is pressed down for this long before the wind takes from it. */
  press: 9,
  flight: 19,
  /** How far from the middle of the pile grains are taken. */
  mouth: 74,
  /** When the next letter begins, as a share of the time one takes. */
  overlap: 0.45,
  /** A grain may change its look this often. */
  beat: 3.4,
  /** Half of the bar of light, which the sand must not cover. */
  barHalf: 10,
} as const

/** Frames that one outline, the light and the camera need. */
export const LENGTH = { draw: 18, light: 20, pull: 20, lines: 14, linesOut: 12 } as const

/** Side of a point, on a small logo and on a large one, and the least space between two of them. */
export const POINT = { small: 4.8, large: 6.4, apart: 16 } as const
