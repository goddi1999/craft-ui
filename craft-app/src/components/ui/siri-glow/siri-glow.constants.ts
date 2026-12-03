// read from an iOS 18 screen recording at 30 fps (see .reanimate/siri-glow/spec.md). Stops sit
// every 30° clockwise from the top; on a tall screen the long sides cover most of the circle, so
// colours repeat to keep gold along the top, pink and red down the whole right side, blue and cyan
// along the bottom, and purple into orange up the left
export const DEFAULT_COLORS = [
  '#ffcf4a', '#ff8a3d', '#ff3b8d', '#ff3b8d', '#ff2d55', '#ff2d55',
  '#3d7bff', '#4fd0ff', '#a259ff', '#a259ff', '#ff6a3d', '#ffb347',
] as const

/**
 * The studio palette (ink → sand), the same values as `speech-bubble` and `glow-progress`, copied
 * here so this folder stays self-contained.
 */
export const GLOW_BASE_COLORS = {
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
  cream: '#f1efe9',
  coral: '#f47560',
  rose: '#ec4f7a',
  orchid: '#c25ed8',
  indigo: '#5a5cf0',
  navy: '#27408b',
  cyan: '#1fb5d4',
  lime: '#9ccc3c',
  moss: '#6b8e3a',
  pine: '#2f7d5b',
  plum: '#7c3a73',
  slate: '#5d6b7e',
  sand: '#d6b88a',
} as const

/** Every colour option in palette order, rainbow first, for pickers and demos. */
export const SIRI_GLOW_COLOR_NAMES = ['rainbow', ...Object.keys(GLOW_BASE_COLORS)] as Array<
  'rainbow' | keyof typeof GLOW_BASE_COLORS
>

/** Where the light starts, as a percentage of the screen: the right edge by the side button. */
export const DEFAULT_ORIGIN = { x: 100, y: 35 } as const

/** Seconds for the colours to drift once round the edge. */
export const FLOW_DURATION = 10
/** Seconds for one breath of the soft glow (in and out). */
export const BREATH_DURATION = 2.6

// timings from the recording, in seconds after the trigger
/** First light appears at the origin. */
export const SWEEP_DELAY = 0
/** The sweep runs past the farthest corner; with the ease-out it covers the screen at ≈0.28 s, as in the recording. */
export const SWEEP_DURATION = 0.9
/** The lens and tint hold until ≈0.3 s, then drain; gone by ≈0.8 s. */
export const WASH_DURATION = 0.85
/** The edge band lands thick and thins to its resting width by ≈0.9 s. */
export const SURGE_DURATION = 1.0
export const EDGE_IN = 0.2
export const EDGE_OUT = 0.25

/** How far the sweep travels: a share of the distance to the farthest corner. */
export const SWEEP_END = 140

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
