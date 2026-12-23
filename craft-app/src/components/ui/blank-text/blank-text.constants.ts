import type { Transition } from 'motion/react'

// a classic green / deep red / grey palette with a lighter take for dark mode; the root sets
// the variables, so one prop value works in both themes
export const CORRECT_COLOR = 'var(--blank-correct)'
export const WRONG_COLOR = 'var(--blank-wrong)'
// a blue that keeps white selected text readable in both themes
export const CARET_COLOR = 'var(--blank-caret)'
export const PALETTE_VARS =
  '[--blank-correct:#128238] [--blank-wrong:#A50B0B] [--blank-muted:#9E9E9E] [--blank-caret:#0A66E8] dark:[--blank-correct:#34A85F] dark:[--blank-wrong:#D9473F] dark:[--blank-muted:#8A8A8A] dark:[--blank-caret:#3B8CFF]'

/** The theme's colour tokens (`--oklch-*` in index.css) a result can take by name. */
export const BLANK_COLORS = [
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'orange',
  'pink',
  'darkblue',
  'black',
] as const
// the tokens dark enough for white text; the light ones get dark text
export const DARK_COLORS: readonly string[] = ['darkblue', 'black']
export const DARK_INK = '#141414'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// the word dissolves out of the grey box before the caret takes its place
export const VANISH = { duration: 0.18, ease: EASE_OUT } as const
// on a line the word goes through Input Dissolution's noise sweep instead, in seconds
export const LINE_DISSOLVE_S = 0.7
// words pushed onto another line slide there; WAAPI options
export const WRAP = { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' } as const
// less than this is rounding, not a new line
export const WRAP_MIN_PX = 4

// correct: a quick lift, then an elastic settle (like gsap's elastic.out(1, 0.3))
export const LIFT = { duration: 0.14, ease: EASE_OUT } as const
export const LIFT_Y = -10
export const SETTLE = { type: 'spring', stiffness: 600, damping: 9 } as const

// wrong: a small, quick shake
export const SHAKE_X = [0, -6, 6, -4, 4, -2, 0]
export const SHAKE = { duration: 0.4, ease: 'easeInOut' } as const

// letters, right: each letter hops up and lands with a small overshoot, one after the other
export const JUMP_Y = '-0.42em'
export const JUMP: Transition = {
  duration: 0.42,
  times: [0, 0.38, 1],
  ease: [[...EASE_OUT], [0.34, 1.56, 0.64, 1]],
}
export const JUMP_STEP_S = 0.03
// a long answer still finishes its wave in this time
export const JUMP_SPAN_S = 0.36

/** Width of an empty blank, so there is always a box to type into. */
export const EMPTY = '   '

/** How long the pointer rests on the blank before the reason opens, in ms. */
export const REASON_DELAY_MS = 700
// the reason types itself out: a short pause, then one character at a time
export const TYPE_DELAY_MS = 120
export const TYPE_STEP_MS = 28
