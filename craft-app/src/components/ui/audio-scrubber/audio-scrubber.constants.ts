// read from the reference at 30 fps (60 fps source): on press the play and volume icons blur
// away while the track reaches out to both edges, thickens and the pill grows tall enough for
// the times above it; settled in ~7 frames (≈230 ms) with no visible overshoot. Release runs
// the same way back.
export const MORPH_SPRING = { type: 'spring', duration: 0.32, bounce: 0.1 } as const
export const FADE_DURATION = 0.18
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const BLUR = 4

// geometry, px: the pill is 280 wide; collapsed it is a 40 px capsule, expanded 62 px tall
export const PILL_WIDTH = 280
export const PILL_RADIUS = 20
export const COLLAPSED = { top: 22, height: 40, trackInset: 44, trackTop: 18, trackHeight: 4 }
export const EXPANDED = { top: 0, height: 62, trackInset: 14, trackTop: 40, trackHeight: 8 }

// dragging past either end stretches the track a little, with growing resistance
export const MAX_STRETCH = 10
// a press that moves less than this is a click: it jumps to that spot instead of dragging
export const CLICK_SLOP = 3

export const KEY_STEP = 1
export const PAGE_STEP = 5
