import type { ComponentProps, Key, ReactNode } from 'react'

import type { STROKE_COLORS } from './stroke-transition.constants'

export type StrokeDirection = 'forward' | 'backward'

export type StrokeColor = keyof typeof STROKE_COLORS

export type StrokeTransitionProps = Omit<ComponentProps<'div'>, 'children' | 'color'> & {
  /** Change this to transition. The stroke covers the old content, swaps in the new, then clears. */
  transitionKey: Key
  children: ReactNode
  /** `backward` mirrors the stroke so it enters from the other side. @default 'forward' */
  direction?: StrokeDirection
  /** Seconds for each half: drawing over, then clearing off. @default 0.85 */
  duration?: number
  /** Colour of the stroke, from the agent bot's palette. @default 'lavender' */
  color?: StrokeColor
  /** Extra classes for the stroke. A `text-*!` class here overrides `color`. */
  strokeClassName?: string
  /** Called once the new content is fully revealed. */
  onTransitionEnd?: () => void
}
