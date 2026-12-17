export const EVERY = 4
/** Faster than this, a swap would start before the last one has landed. */
export const MIN_EVERY = 1.5
export const MAX_VISIBLE = 4

export const CARD = { width: 196, height: 246 } as const
/** How far each card stands behind the one before it, in px. */
export const STEP = { x: 34, y: 26, z: 70 } as const
/** Room around the stack, in px, for the slant and the shadow. */
export const ROOM = { x: 62, y: 26 } as const
export const SKEW = 6

/** Px a drag can carry the card at most: it pulls like a rubber band. */
export const REACH = 160
/** Degrees the card turns per px it is dragged sideways. */
export const TURN = 0.05
/** A shorter drag, in px, counts as a press. */
export const PRESS = 6
/** Px of drag that send the card to the back. */
export const FAR = 70
/** A quick fling needs less: px, and px per ms. */
export const FLING = { distance: 24, speed: 0.6 } as const
