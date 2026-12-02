// read from the reference at 30 fps: the pill widens with a small overshoot over ~6 frames
// (≈200 ms) and settles; the red knob grows out of the bell from the left through a blur in the
// same window, and the label crosses Ring → Silent through a blur
export const PILL_SPRING = { type: 'spring', duration: 0.42, bounce: 0.3 } as const
export const KNOB_SPRING = { type: 'spring', duration: 0.36, bounce: 0.25 } as const
export const SWAP_DURATION = 0.2
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const BLUR = 5

// sizes measured against the pill height (40 px): ring 4.5× wide, silent 5.2×, knob 1.5× × .66×
export const PILL_HEIGHT = 40
export const RING_WIDTH = 180
export const SILENT_WIDTH = 208

export const SILENT_RED = '#ff3b30'

// switching to ring shakes the bell like iOS does: a few damped swings over ~half a second
export const BELL_SWING = [0, -22, 18, -12, 7, -3, 0]
export const BELL_SWING_DURATION = 0.55
