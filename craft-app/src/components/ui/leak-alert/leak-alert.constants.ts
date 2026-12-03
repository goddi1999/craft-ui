export const LEAK_YELLOW = '#ffd75e'
export const PANEL_BG = '#2c2c2c'
export const LOOP_MS = 4000
export const SPURT_RATE = 5

// every size below is a share of the pipe diameter D, measured on the reference
export const PIPE = {
  /** Length of each cylinder. */
  length: 1.4,
  /** Half-width of the end ellipses: how far round the pipe we see. */
  rx: 0.13,
  /** Gap between the left pipe's open end and the right pipe when fully open. */
  gap: 1.0,
  line: 0.012,
} as const

export const PACK = {
  radius: 0.074,
  /** Horizontal distance between particles in a row. */
  spacing: 0.222,
  /** Vertical distance between rows; the middle row sits half a step to the left. */
  row: 0.22,
  /** How far each packed particle drifts, so the pack never reads as a still grid. */
  wobble: 0.014,
} as const

// the loop, as fractions of `loopMs` (4 s in the reference at 30 fps)
export const PHASE = {
  /** Closed and empty. */
  openAt: 0.1,
  /** The pipes slide apart, about 350 ms. */
  openEnd: 0.19,
  /** Particles stop spurting a beat before the close. */
  stopAt: 0.84,
  closeAt: 0.86,
  /** The pipes slide back together, about 350 ms. */
  closeEnd: 0.95,
} as const

// the column-by-column fill as the pipe opens
export const COLUMN_STAGGER_MS = 45
export const COLUMN_POP_MS = 170
