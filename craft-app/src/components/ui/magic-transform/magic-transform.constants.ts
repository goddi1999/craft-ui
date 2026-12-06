/**
 * The app palette. Mirrors chart-card CHART_COLORS and agent-computer-icon BOT_COLORS,
 * copied so this folder stays self-contained.
 */
export const PALETTE = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
  lime: '#8ee000',
  mint: '#00d1b2',
  lavender: '#c27aff',
} as const

/** Result chips top to bottom, then reused round-robin for the particles. */
export const DEFAULT_COLORS = ['lime', 'pink', 'blue', 'orange', 'purple'] as const

// every timing below is measured at a 4 s loop; shorter loops squeeze the burst to fit
export const REFERENCE_PERIOD = 4
export const FLASH_PEAK = 0.05
export const FLASH_END = 0.34
export const FADE_IN = 0.1
export const FADE_OUT_START = 0.95
export const FADE_OUT_END = 2.3
export const TRAVEL = 1.8
/** Where reduced motion parks: the burst fully out, nothing fading yet. */
export const STILL_AT = 0.85

export const EASE_TRAVEL = 'cubic-bezier(0.25, 1, 0.5, 1)'
export const EASE_FADE = 'cubic-bezier(0.45, 0.85, 0.85, 1)'
export const EASE_FLASH = 'cubic-bezier(0.33, 1, 0.68, 1)'

/** Where a result group starts, relative to the tile centre, before it flies out. */
export const RESULT_START_X = 36
export const RESULT_START_SCALE = 0.38
export const PARTICLE_START_X = 24
export const PARTICLE_START_SCALE = 0.6

/**
 * Where each result chip comes to rest, relative to the tile centre. `y` is in units of
 * `gap`, so the column spreads with it; `r` is the final tilt and `r0` the launch tilt.
 */
export const RESULT_LAYOUT = [
  { x: 262, y: -2.23, y0: -4, r: -4, r0: -10.5 },
  { x: 331, y: -0.72, y0: 20, r: 2.4, r0: 6.5 },
  { x: 353, y: 0.33, y0: 24, r: 0, r0: 2.5 },
  { x: 304, y: 1.27, y0: 24, r: -3, r0: -6 },
  { x: 301, y: 2.33, y0: 28, r: -3, r0: -7 },
] as const

export const CHIP_WIDTH = 86
export const CHIP_HEIGHT = 21
export const TABLE_WIDTH = 164
export const TABLE_ROWS = 3
/** Palette colours sit behind a veil so the burst reads as a glow, not as solid paint. */
export const CHIP_ALPHA = 0.6

/** Particles fly into a cone to the right of the tile. */
export const PARTICLE_CONE = 52
export const PARTICLE_MIN_DISTANCE = 60
export const PARTICLE_MAX_DISTANCE = 270
export const PARTICLE_MIN_SIZE = 6
export const PARTICLE_MAX_SIZE = 12

/** The glyph inside the tile, as a fraction of `centerSize`. */
export const ICON_SCALE = 0.55
/** The purple wash just left of the axis. */
export const BAND_WIDTH = 48
export const BAND_ALPHA = 0.09
/** Enough documents to cover the left half of very wide stages. */
export const CONVEYOR_REACH = 2600

/** The picture on image documents: a grid of 4 px cells, tiled if the card is wider. */
export const DITHER_CELL = 4
export const DITHER_COLS = 47
export const DITHER_ROWS = 32
