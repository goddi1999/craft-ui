export const LABELS = ['Before', 'After'] as const

/** The ends of the line hang on the knob by this spring. Firm enough to flex without a wobble. */
export const JELLY = { stiffness: 620, damping: 44 } as const
export const GLIDE = { type: 'spring', visualDuration: 0.35, bounce: 0 } as const
/** Px the line bends at most, and px per px that its ends are behind. */
export const MAX_BEND = 9
export const FLEX = 0.5
/** Percent of its width the picture behind drifts against the line. */
export const DRIFT = 4

/** Frame widths per second that throw the line to the edge. */
export const FLICK = 2.5
/** A finger that has rested this long, in ms, is not flicking any more. */
export const REST = 80
export const KEY_STEP = 0.1

/** A tag goes when the line comes this close to its edge. */
export const TAG_ROOM = 0.3
