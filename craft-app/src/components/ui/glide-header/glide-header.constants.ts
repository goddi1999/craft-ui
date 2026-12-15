import type { GlideHeaderPage } from './glide-header.types'

/** Where each page sits on the strip. */
export const POSITION: Record<GlideHeaderPage, number> = { start: -1, home: 0, end: 1 }

/** Fast and without overshoot: most of the way in 80ms, settled by 300ms. */
export const GLIDE = { type: 'spring', stiffness: 480, damping: 44 } as const
export const INSTANT = { duration: 0 } as const

/** Px of a side button, and from its edge to the header's. */
export const BUTTON = 40
export const INSET = 8

/** How far the parts travel in one step, in header widths (cqw). */
export const PILL_TRAVEL = 113
export const BACK_TRAVEL = 50
export const EXIT_TRAVEL = 60

export const LABEL_SCALE = 0.75
