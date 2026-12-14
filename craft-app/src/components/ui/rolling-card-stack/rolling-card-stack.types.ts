import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import type { ROLLING_CARD_ACCENTS } from './rolling-card-stack.constants'

/** One of the app's accent tokens (`--oklch-*`). */
export type RollingCardAccent = (typeof ROLLING_CARD_ACCENTS)[number]

export type RollingCardStackLayout = 'desktop' | 'mobile'

export type RollingCardItem = {
  id: string | number
  /** Short label in the card's header, next to the icon. */
  caption: string
  title: string
  description: string
  /** Photo on the card. */
  image: string
  /** What the photo shows, for screen readers. Left out, the photo is decorative. */
  alt?: string
  /** Colours the header icon. Left out, the icon uses the text colour. */
  accent?: RollingCardAccent
  /** Icon in the header. */
  icon?: LucideIcon
  /** Where the card's action link goes. Without it the action is plain text. */
  href?: string
  /** Text of the action, on the desktop layout. @default 'Explore concept' */
  actionLabel?: string
}

/** Width and lift of one place in the stack. */
export type RollingCardTier = {
  /** Card width, as a share of the stage. */
  width: string
  /** Px the card sits above the stage's bottom. */
  offset: number
}

export type RollingCardStackProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The cards, first one on top. */
  cards: readonly RollingCardItem[]
  /** Wide cards with text beside the photo, or narrow cards with the photo below. @default 'desktop' */
  layout?: RollingCardStackLayout
  /** Moves to the next card on a timer. Pauses on hover and focus. @default false */
  autoPlay?: boolean
  /** Milliseconds between autoplay steps. @default 4000 */
  autoPlayInterval?: number
  /** Dots and previous / next buttons under the stack. @default true */
  showPagination?: boolean
  /** The card on top, when controlled. */
  index?: number
  /** The card on top at first, when uncontrolled. @default 0 */
  defaultIndex?: number
  /** Called when another card comes to the top, with its place in `cards`. */
  onIndexChange?: (index: number, card: RollingCardItem) => void
}
