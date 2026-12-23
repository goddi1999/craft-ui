// read from the reference at 30 fps: the card grows into the page in about 9 frames and lands
// softly; closing is a touch quicker. Both are on-screen morphs, so a strong ease-out that
// still moves early, not a symmetric ease-in-out.
export const OPEN = { duration: 0.34, ease: [0.23, 1, 0.32, 1] } as const
export const CLOSE = { duration: 0.3, ease: [0.23, 1, 0.32, 1] } as const
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// the reading column in the open document; cards show the same column scaled down
export const DOC_COLUMN = 480
export const DOC_TOP = 72
export const DOC_SIDE_MIN = 24
export const CARD_RADIUS = 14

export const SIZES = {
  doc: { width: 168, height: 212 },
  sticky: { width: 108, height: 96 },
  photo: { width: 184, height: 124 },
} as const
export const CARD_PADDING = 14

export const TIDY_GAP = 14
export const TOAST_MS = 3600
export const NUDGE_PX = 16

export const STICKY_TONES = {
  lime: { background: '#8ef56b', ink: '#123d06' },
  mint: { background: '#c8f6bd', ink: '#1d3b17' },
  grey: { background: '#e9eaec', ink: '#2c2d30' },
} as const

export const BOARD_BG = '#e3e5e8'
export const PAPER_BG = '#fbfbfc'

// the white border around a photo, and how much rounder the card is than the picture in it
export const IMAGE_FRAME = 6
export const IMAGE_INSET_RADIUS = 5
export const STICKY_RADIUS = 6

export const CARD_SHADOW = 'shadow-[0_1px_2px_rgb(0_0_0/.06),0_14px_30px_-14px_rgb(0_0_0/.28)]'

export const NOTE_LABEL = 'Untitled'
export const BACK_LABEL = 'Board'
