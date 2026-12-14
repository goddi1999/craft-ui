import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import type { CHIP_CAROUSEL_COLORS } from './chip-carousel.constants'

/** One of the app's accent tokens (`--oklch-*`). */
export type ChipCarouselColor = (typeof CHIP_CAROUSEL_COLORS)[number]

export type ChipCarouselItem = {
  id: string
  /** Text on the chip and on the caption badge. */
  label: string
  icon: LucideIcon
  /** The photo on the card. */
  image: string
  /** What the photo shows, for screen readers. Falls back to `label`. */
  alt?: string
  /** The line under the badge on the active card. */
  description: string
}

/** Where a card sits relative to the active one. */
export type ChipCarouselCardStatus = 'active' | 'prev' | 'next' | 'hidden'

export type ChipCarouselProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The features: one chip and one card each. */
  items?: readonly ChipCarouselItem[]
  /** Colour of the chip panel. @default 'blue' */
  accent?: ChipCarouselColor
  /** Milliseconds each item stays before the next. @default 3000 */
  interval?: number
  /** Move to the next item on its own. Pauses on hover and focus. @default true */
  autoPlay?: boolean
  /** The active item, when controlled. */
  index?: number
  /** The first active item, when uncontrolled. @default 0 */
  defaultIndex?: number
  /** Called when the active item changes, by autoplay or a chip. */
  onIndexChange?: (index: number) => void
}
