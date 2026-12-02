import type { ComponentProps, ReactNode } from 'react'

export type SmearCardStackItem = {
  id: string
  /** What the white face shows. */
  content: ReactNode
  /** Read out when the card comes to the top. @default the card's position */
  label?: string
  /** Colour of the card's back. @default a hue that steps on with every card */
  color?: string
}

export type SmearCardStackDirection = 'left' | 'right'

/**
 * A stack of face-down cards. The top card shows its white face; swipe or tap it and it flies
 * off with a spring while the next one flips over. Pull the top card up or down and it
 * stretches into a rainbow smear, then springs back when you let go.
 */
export type SmearCardStackProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The cards, first on top. The stack loops, so it never runs out. */
  items: SmearCardStackItem[]
  /** Called when a card is sent off, with the card that left. */
  onSwipe?: (item: SmearCardStackItem, direction: SmearCardStackDirection) => void
  /** Px of sideways drag that sends a card off; a fast flick sends it sooner. @default 90 */
  threshold?: number
  /** Stretch the card into a rainbow smear on a vertical pull. @default true */
  smear?: boolean
  /** How far the smear reaches past the card's resting place, as a share of the pull. @default 0.7 */
  trailStretch?: number
  /** Accessible name of the stack. @default 'Card stack' */
  label?: string
}
