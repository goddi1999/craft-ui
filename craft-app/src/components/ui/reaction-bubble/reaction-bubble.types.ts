import type { ComponentProps, ReactNode } from 'react'

/** One reaction: its id, the name screen readers hear and a filled 24×24 icon. */
export type Reaction = { id: string; label: string; icon: ReactNode }

/**
 * A black reaction bar with a round coloured bubble above it. The bubble shows the picked
 * reaction, and its icon melts into the next one when you pick another.
 */
export type ReactionBubbleProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** Reactions in the bar. @default flame, crown and toast */
  reactions?: Reaction[]
  /** The picked reaction id (controlled). */
  value?: string
  /** The reaction picked first (uncontrolled). @default the second reaction */
  defaultValue?: string
  /** Called with the picked reaction id. */
  onValueChange?: (id: string) => void
  /** Bubble colour. @default '#9a8cf7' */
  color?: string
  /** Accessible name of the bar. @default 'Reaction' */
  label?: string
}
