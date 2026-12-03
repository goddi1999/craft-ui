// timings read frame by frame from the reference edit (30 fps):
// each line sharpens out of a heavy blur in ~7 frames, the next line starts ~11 frames later,
// and on the way out the lines blur away top first, a little slower than they came in
export const ENTER_DURATION = 0.26
export const EXIT_DURATION = 0.26
export const STAGGER = 0.36
export const EXIT_STAGGER = 0.3
export const BLUR_FROM = 14

// plain ease: the reference sharpens steadily over ~7 frames, it does not snap in
export const EASE_OUT = [0.25, 0.1, 0.25, 1] as const
// ease-in on exit: it lingers, then dissolves
export const EASE_IN = [0.55, 0, 1, 0.45] as const

// each following line steps right by this many em, so the stack reads as one diagonal
export const INDENT_EM = 1.9

// soft grey drop shadow under white type, so it holds up on light and dark footage
export const TEXT_SHADOW = '0 .06em .28em rgb(0 0 0 / .55), 0 0 .9em rgb(0 0 0 / .25)'
