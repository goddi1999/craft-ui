// measured off a 2880 px wide screen recording at 60 fps

export const BLOB_COLOR = '#fbff12'
/** The disc trails the pointer: a soft spring with a little lag, as in the reference. */
export const BLOB_SPRING = { stiffness: 170, damping: 20, mass: 0.8 } as const
export const BLOB_GROW_SPRING = { type: 'spring', duration: 0.5, bounce: 0.2 } as const

/** One letter swaps about every 80–100 ms, left to right. */
export const MORPH_STAGGER = 80
export const MORPH_LETTER = { duration: 0.16, ease: [0.23, 1, 0.32, 1] } as const

export const RULER_TICKS = 16
