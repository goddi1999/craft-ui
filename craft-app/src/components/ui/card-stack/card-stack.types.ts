import type { ComponentProps, ReactNode } from 'react'

import type { ARROWS } from './card-stack.constants'

export type ArrowKey = keyof typeof ARROWS

export type CardStackItem = {
  id: string | number
  /** A photo that fills the card. */
  image?: string
  /** What the photo shows, for screen readers. Empty for a decorative photo. */
  alt?: string
  /** Anything else to put on the card, when there is no image. */
  content?: ReactNode
  /** Classes for this one card, such as a background colour. */
  className?: string
}

export type CardStackProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The cards. The last one sits on top. */
  items: readonly CardStackItem[]
  /** Card width: a number in px or any CSS length. @default 300 (capped at 100%) */
  cardWidth?: number | string
  /** Card height: a number in px or any CSS length. Matches the width when left out. */
  cardHeight?: number | string
  /** Px of drag that sends the top card to the back; a shorter drag springs back. @default 180 */
  sensitivity?: number
  /** Each card leans a little its own way, the same way on every render. @default true */
  randomRotation?: boolean
  /** Degrees each card under the top one turns, so the stack fans out. @default 4 */
  fan?: number
  /** Degrees the top card tilts in 3D at full drag. 0 keeps it flat. @default 60 */
  tilt?: number
  /** A click or Enter on the top card sends it to the back too. @default true */
  sendToBackOnClick?: boolean
  /**
   * Right and down go to the next card, left and up back to the one before, while the stack has the
   * focus or the pointer is over it. @default true
   */
  arrowKeys?: boolean
  /** How many cards show at once. @default 5 */
  maxVisible?: number
  /** Classes for every card. */
  cardClassName?: string
  /** Called when a card goes to the back, with its place in `items`. */
  onSwipe?: (item: CardStackItem, index: number) => void
}
