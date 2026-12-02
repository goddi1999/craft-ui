export const ACCENT = '#e5532b'
/** The dot is a lighter, softer version of the line colour. */
export const DOT_ALPHA = 0.72

export const LINE_W = 2
export const DOT_SIZE = 22
/** How far the scrub line runs past the bars, above and below. */
export const LINE_OVERHANG_TOP = 14
export const LINE_OVERHANG_BOTTOM = 22
/** The pointer counts as "on the bars" this far above and below them. */
export const HIT_SLOP_Y = 18
/** Room around the bars for the dot and the labels. */
export const PAD_TOP = 64
export const PAD_BOTTOM = 48

/** Fast enough to stay on the pointer, soft enough that line ↔ dot passes through a capsule. */
export const MARKER_SPRING = { stiffness: 520, damping: 40, mass: 0.7 }
export const LABEL_FADE = { duration: 0.18, ease: [0.23, 1, 0.32, 1] } as const
