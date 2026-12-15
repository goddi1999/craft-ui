import type { ComponentProps, ReactNode } from 'react'

export type WalkLoaderProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Seconds one foot takes for a full stride. */
  duration?: number
  /** Px height of the figure. */
  size?: number
  /** Freezes the figure mid-step. */
  paused?: boolean
  /** Draws the soft shadow under the feet. */
  shadow?: boolean
  /** Short muted text under the figure, like “Loading…” or “404”. */
  caption?: ReactNode
  /** What screen readers announce; the caption when there is one, else “Loading”. */
  label?: string
}
