// read from the reference at 30 fps (60 fps source):
// the press dips the pill for ~5 frames, then the swap to Cancel takes ~5 frames (≈170 ms):
// the fill fades red → pale pink, the labels cross through a blur, and the trash disc slides up
// and out to the top-right corner where it turns into the red countdown badge
export const SWAP_DURATION = 0.2
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
// the disc travels a short way and lands with a hint of overshoot
export const DISC_SPRING = { type: 'spring', duration: 0.32, bounce: 0.22 } as const
// each digit that changes rolls in from above through a blur in ~6 frames, the one that stays
// put does not move
export const DIGIT_DURATION = 0.22
export const LABEL_BLUR = 4

export const TICK_MS = 1000
export const DEFAULT_SECONDS = 10

export const RED = '#e5162f'
export const PALE = '#fcd7db'

// the disc (centre 22 px in from the right edge, vertically centred) becomes a badge whose centre lands 12 px in from the
// right edge and 4 px below the top edge, so it hangs over the corner
export const BADGE_OFFSET = { x: 10, y: -18 }
