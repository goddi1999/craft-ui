export const ACCENT = '#f5d90a'
export const COMPARE = '#5b5e63'

/** Room for the head dots and the stroke at the edges. */
export const PAD = { top: 14, right: 10, bottom: 10, left: 0 }
export const HEAD_R = 4.5

/** The head trails the pointer a little, the way the reference lags behind the cursor. */
export const SCRUB_SPRING = { type: 'spring', stiffness: 140, damping: 24, mass: 0.8 } as const
/** Strong ease-out: the draw-in leaves fast and settles into the last point. */
export const DRAW_EASE = [0.23, 1, 0.32, 1] as const
/** Samples per curve used to find the head's height for any x. */
export const SAMPLES = 480
