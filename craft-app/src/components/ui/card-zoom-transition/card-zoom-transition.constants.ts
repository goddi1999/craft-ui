// at 30 fps the article covers the page within ~6 frames of the click and settles over ~6 more:
// one long, strong ease-out
export const ZOOM_IN = { duration: 0.42, ease: [0.23, 1, 0.32, 1] } as const
// the article is opaque within ~5 frames, the page behind gone a little later
export const FADE_IN = { duration: 0.18, ease: [0.23, 1, 0.32, 1] } as const
export const PAGE_OUT = { duration: 0.26, ease: [0.23, 1, 0.32, 1] } as const

// going back is quicker: shrunk onto the card in ~5 frames
export const ZOOM_OUT = { duration: 0.32, ease: [0.23, 1, 0.32, 1] } as const
export const FADE_OUT = { duration: 0.2, delay: 0.06, ease: [0.23, 1, 0.32, 1] } as const
export const PAGE_IN = { duration: 0.22, ease: [0.23, 1, 0.32, 1] } as const

export const REDUCED = { duration: 0.15, ease: 'easeOut' } as const
