import type { Halves } from './logo-gate.types'

export const MARK = { width: 230, height: 276 } as const

/** A leaf, cut by a slanted gap. The right half is the left one turned upside down. */
export const DEFAULT_HALVES: Halves = [
  'M0 80 C0 36 36 0 80 0 L96 0 L44 276 L0 276 Z',
  'M230 196 C230 240 194 276 150 276 L134 276 L186 0 L230 0 Z',
]
export const DEFAULT_WORD = 'Craft UI.'
export const DEFAULT_TAGLINE = 'Every part has its place.'

/** The gate starts here. Its own keys count from 0. */
export const GATE_AT = 108
/** First and last frame of each part, and the frame that is shown when nothing may move. */
export const RANGES = {
  film: { from: 0, to: 198, still: 197 },
  logo: { from: 0, to: 92, still: 76 },
  gate: { from: 96, to: 198, still: 197 },
} as const

/** All keys are written for a stage of 960 × 540. */
export const HALF_STAGE = { width: 960, height: 540 } as const

export const INKS = { white: '#fbfcfa', gate: '#f1f2ec', shade: '#74746f', line: '#8b9092' } as const
