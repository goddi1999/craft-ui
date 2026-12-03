// read from the reference at 30 fps: the questions leave the transcript and land in the stack
// in about 11 frames, all together, while the page behind blurs over the same stretch.
// A pick sends them back in about the same time; the blur clears in ~8 frames after.
export const FLY = { duration: 0.4, ease: [0.23, 1, 0.32, 1] } as const
export const UNBLUR = { duration: 0.26, ease: [0.23, 1, 0.32, 1] } as const
// counted from the pick: the flight and the unblur take ~0.7 s, then the mark holds a beat
export const HIGHLIGHT_MS = 1600

export const BLUR_PX = 5
export const DIM = 0.55

export const STACK_GAP = 6
// space between the stack and the composer
export const STACK_OFFSET = 12
// the stack never runs above this line; past it, it scrolls
export const STACK_TOP = 12
// breathing room above the oldest question inside the scroller
export const STACK_PAD = 8
// height of the fade at a scrollable edge
export const STACK_FADE = 36
// where a picked question lands, from the top of the transcript
export const JUMP_TOP = 56
