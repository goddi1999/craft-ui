// read from the reference at 30 fps: about 25 characters a second, steady, no human jitter
export const CHAR_MS = 40
// the bubble grows a line at a time; this is the tween for each new line
export const GROW_DURATION = 0.18
export const EASE_OUT = [0.22, 1, 0.36, 1] as const
// the bubble arrives with the media: a short pop from its tail corner
export const ENTER_DURATION = 0.24

export const BUBBLE_BLUE = '#0a84ff'
// the glow is the bubble colour bleeding onto the dark background, not a shadow
export const BUBBLE_GLOW = '0 10px 34px -6px rgb(10 132 255 / .6), 0 0 0 .5px rgb(255 255 255 / .08) inset'
