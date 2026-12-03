// measured from the reference (a 2x recording): rows 34px apart, each level 24px further in
export const ROW_HEIGHT = 34
export const INDENT = 24
// the chevron sits in a 24px column; its centre is where a child's guide drops from
export const CHEVRON_COLUMN = 24
export const ROW_PAD = 16
// the guide curves 12px to the right into the child row
export const ELBOW_WIDTH = 12
export const ELBOW_RADIUS = 6

// at 30 fps the highlight is fully on the new row within ~3 frames and the old one takes ~5 to go:
// not a slide but a cross-fade, quick in and a little slower out
export const HIGHLIGHT_IN_MS = 90
export const HIGHLIGHT_OUT_MS = 180
// a group folds within a frame or two in the reference; a short height tween keeps the rows below from teleporting
export const FOLD_TRANSITION = { duration: 0.14, ease: [0.23, 1, 0.32, 1] } as const
export const CHEVRON_MS = 150
