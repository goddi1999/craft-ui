import type { ValueAnimationTransition } from 'motion/react'

import type { CardStackItem } from './card-stack.types'

export const SENSITIVITY = 180
export const FAN = 4
export const TILT = 60
export const MAX_VISIBLE = 5
/** How much smaller each card under the top one is. */
export const SCALE_STEP = 0.06
/** Drag px that reaches the full tilt. */
export const TILT_REACH = 100
export const DRAG_ELASTIC = 0.6
export const SPRING = { type: 'spring', stiffness: 260, damping: 20 } as const
export const REDUCED = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const

/** Where each arrow key sends a card, and whether it goes on or back through the stack. */
export const ARROWS = {
  ArrowRight: { x: 1, y: 0, step: 'next' },
  ArrowDown: { x: 0, y: 1, step: 'next' },
  ArrowLeft: { x: -1, y: 0, step: 'previous' },
  ArrowUp: { x: 0, y: -1, step: 'previous' },
} as const
/** Controls that need the arrow keys for themselves. */
export const USES_ARROWS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="radio"], [role="tab"], [role="listbox"], [role="menu"], [role="spinbutton"]'
/** Px a card swings out in the direction of the key. */
export const NUDGE = 70
export const NUDGE_TIME: ValueAnimationTransition<number> = {
  duration: 0.35,
  times: [0, 0.35, 1],
  ease: [0.23, 1, 0.32, 1],
}

/** Leans for cards without a usable id, in degrees. */
export const PRESET_LEANS = [2.66, -1.05, -2.8, 1.93, -0.59, 3.12, -2.4]

const PHOTO = 'auto=format&fit=crop&w=800&q=80'

/** Five sample photos, for demos and as a starting point. */
export const DEFAULT_CARDS: CardStackItem[] = [
  { id: 'card-0', image: `https://images.unsplash.com/photo-1715196372160-31ba56b1a2f9?${PHOTO}` },
  { id: 'card-1', image: `https://images.unsplash.com/photo-1725598942850-264692e08148?${PHOTO}` },
  { id: 'card-2', image: `https://images.unsplash.com/photo-1771926623926-a644527a40dc?${PHOTO}` },
  { id: 'card-3', image: `https://images.unsplash.com/photo-1768078557733-f3fb33926de0?${PHOTO}` },
  { id: 'card-4', image: `https://images.unsplash.com/photo-1765660463147-ffe356af64c6?${PHOTO}` },
]
