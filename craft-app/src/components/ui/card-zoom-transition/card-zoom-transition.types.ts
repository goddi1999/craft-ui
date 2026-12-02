import type { ComponentProps, ReactNode } from 'react'

export type CardZoomItem = {
  id: string
  title: string
  /** A short line under the title, like a date. */
  meta?: string
  /** Drawn in the card and again, bigger, as the article's hero. Both are 16:10; size it relatively. */
  preview: ReactNode
  /** The article body under the hero. */
  body: ReactNode
}

/**
 * A grid of writing cards that zooms into an article page: the whole article scales up out
 * of the card's preview, which lands as its hero, while the page behind fades; back shrinks
 * it into the card again. Built from a screen recording of a personal site.
 */
export type CardZoomTransitionProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The cards, in grid order. */
  items: CardZoomItem[]
  /** Anything above the grid: a bio, other sections. */
  intro?: ReactNode
  /** Heading over the grid. @default 'Writing' */
  heading?: string
  /** Text of the article's back link. @default 'Back' */
  backLabel?: string
  /** The article open at first. */
  defaultOpenId?: string | null
  /** Called with the id when an article opens, and null when it closes. */
  onOpenChange?: (id: string | null) => void
}
