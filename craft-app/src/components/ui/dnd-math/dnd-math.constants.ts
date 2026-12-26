import type { CSSProperties } from 'react'

import { NEUTRALS } from '@/lib/colors'

import type { DnDMathBlock } from './dnd-math.types'

export const DEFAULT_LOCALE = 'de-DE'
export const DEFAULT_POINTS = 10

/** Palette blocks, in order. */
export const BLOCKS: ReadonlyArray<{ block: DnDMathBlock; label: string; hint: string }> = [
  { block: 'equation', label: 'Equation', hint: 'Type a step like 40 × 8,50 €' },
  { block: 'sum', label: 'Sum', hint: 'Drop results in to add them up' },
]

/**
 * Apple Notes colours, light and dark. Yellow is the only accent: solved, selected, drop
 * indicators and focus. Correct and wrong stay calm (low saturation) and always carry an icon,
 * so they never compete with the yellow and still read without colour.
 */
export const PALETTE = {
  accent: ['#FFD52E', '#E3BC22'],
  /** The yellow for thin strokes (drop line, rings, focus), where #FFD52E is too pale on white. */
  accentDeep: ['#E0A800', '#FFD52E'],
  /** Text on a yellow tint. */
  accentInk: ['#5C4A00', '#FFE27A'],
  surface: ['#F9F9F9', '#1C1C1E'],
  /** Chips and the floating copy, a step above the surface. */
  raised: ['#FFFFFF', '#2C2C2E'],
  hairline: [NEUTRALS[200], '#38383A'],
  /** Soft grey button fill, and its pressed / hovered step. */
  fill: ['#EFEFEF', '#2C2C2E'],
  fillStrong: ['#E4E4E4', '#3A3A3C'],
  correct: ['#4F8A5B', '#7BBF8A'],
  wrong: ['#C4554D', '#E07A72'],
} as const

/**
 * The palette as CSS variables (`--dnd-accent`, …) for the root and the floating copy. Each is a
 * `light-dark()` pair, resolved by the `color-scheme` the element sets for light and `.dark`.
 */
export const PALETTE_VARS = Object.fromEntries(
  Object.entries(PALETTE).map(([name, [light, dark]]) => [
    `--dnd-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
    `light-dark(${light}, ${dark})`,
  ]),
) as CSSProperties

/** Pixels the pointer travels before a press becomes a drag. Below it, it's a click. */
export const DRAG_THRESHOLD = 4

/** How far outside the canvas a drop still counts, in px. */
export const DROP_SLOP = 24

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Rows and chips entering: a short rise from 97 %. */
export const ENTER = { duration: 0.2, ease: EASE_OUT } as const
export const EXIT = { duration: 0.15, ease: EASE_OUT } as const
/** Reduced motion: opacity only, quick. */
export const FADE = { duration: 0.12, ease: EASE_OUT } as const

/** Pick-up: the copy springs up a little bigger and tilted, with a bouncy spring. */
export const LIFT = { type: 'spring', visualDuration: 0.28, bounce: 0.45 } as const
export const LIFT_SCALE = 1.05
export const LIFT_ROTATE = -2

/** A successful drop: the copy flies into its landing spot. */
export const LAND = { type: 'spring', visualDuration: 0.3, bounce: 0.2 } as const
/** The copy settling to scale 1 on drop, and the landed chip bouncing in: small overshoot. */
export const SETTLE = { type: 'spring', visualDuration: 0.32, bounce: 0.3 } as const
export const SETTLE_FROM = 0.9
/** Nowhere to land (or rejected): spring back home, no overshoot to speak of. */
export const RETURN = { type: 'spring', visualDuration: 0.3, bounce: 0.12 } as const

/** The rounded shock rings that leave a landed chip: how far (px), how long (s), how strong. */
export const RIPPLE = {
  travel: 14,
  duration: 0.5,
  lag: 0.065,
  opacity: 0.9,
  ease: [0.16, 1, 0.3, 1],
} as const

/** A wrong answer or a rejected drop: a damped, clearly visible shake. */
export const SHAKE_X = [0, -10, 10, -8, 8, -4, 4, 0]
export const SHAKE = { duration: 0.42, ease: 'easeInOut' } as const

/** Check marks land one row after another. */
export const MARK_STAGGER = 0.05

/** How many changes Undo can take back; past it the oldest drops out. */
export const HISTORY_LIMIT = 50
