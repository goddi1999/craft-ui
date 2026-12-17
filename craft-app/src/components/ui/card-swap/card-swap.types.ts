import type { ComponentProps } from 'react'

export type CardSwapItem = {
  id: string | number
  /** Shown on the card, and read out by screen readers. */
  title: string
  image: string
}

export type CardSwapProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The cards, front one first. */
  items: readonly CardSwapItem[]
  /** Swaps by itself. Waits while a pointer or the focus is on the stack. @default false */
  auto?: boolean
  /** Seconds between two swaps while `auto` is on, 1.5 or more. @default 4 */
  every?: number
  /** How many cards show at once. @default 4 */
  maxVisible?: number
}
