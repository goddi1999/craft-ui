// sizes are in cqw of the post width, measured off a 540 px wide screen recording
// where the post is 396 px wide
export const LIKE_RED = '#ff3040'
export const VERIFIED_BLUE = '#0095f6'
export const STORY_RING = 'conic-gradient(from 200deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75)'

// heart pop: a quick dip, an overshoot, then rest
export const HEART_POP = { scale: [1, 0.8, 1.18, 1] }
export const HEART_POP_TIMES = [0, 0.25, 0.6, 1]

// the big double-tap heart grows past its size, settles, then floats away
export const BURST_IN = { duration: 0.32, ease: [0.34, 1.56, 0.64, 1] as const }
export const BURST_HOLD_MS = 520

export const DOUBLE_TAP_MS = 300
