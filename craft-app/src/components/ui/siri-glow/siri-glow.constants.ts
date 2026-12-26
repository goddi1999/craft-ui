import { STUDIO_COLOR_NAMES, pickColors } from '@/lib/colors'

// read from an iOS 18 screen recording at 30 fps (see .reanimate/siri-glow/spec.md). Stops sit
// every 30° clockwise from the top; on a tall screen the long sides cover most of the circle, so
// colours repeat to keep gold along the top, pink and red down the whole right side, blue and cyan
// along the bottom, and purple into orange up the left
export const DEFAULT_COLORS = [
  '#ffcf4a', '#ff8a3d', '#ff3b8d', '#ff3b8d', '#ff2d55', '#ff2d55',
  '#3d7bff', '#4fd0ff', '#a259ff', '#a259ff', '#ff6a3d', '#ffb347',
] as const

/** The 24 studio colours (ink to sand), from @/lib/colors. */
export const GLOW_BASE_COLORS = pickColors(STUDIO_COLOR_NAMES)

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
