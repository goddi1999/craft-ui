/** The strong ease-out used for everything that enters or leaves. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const SETTLE = { type: 'spring', duration: 0.3, bounce: 0.1 } as const

/** Height of one row of the column, and so how far a pointer moves for one step, in px. */
export const ROW = 34
/** Height of the blue field behind a unit: at rest, and while its column rolls. */
export const UNIT_HEIGHT = 40
export const OPEN_HEIGHT = 116

/** Widths in px. The digits never push anything aside, so these stay fixed. */
export const DIGIT = 14
export const PAD = 8
export const SUFFIX = { hours: 22, minutes: 24 } as const

/** A pointer that moved less than this many px was a press. */
export const DRAG_SLOP = 4
export const HOUR = 60
export const DEFAULT_PRESETS = [15, 30, 45, 60, 120] as const
export const DEFAULT_ACCENT = '#3b7bea'
