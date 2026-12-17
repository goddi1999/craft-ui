import type { ComponentProps, ReactNode, Ref } from 'react'

export type BookmarkCollectState = 'idle' | 'playing' | 'done'

/** The moving pieces, found by `data-part`. */
export type BookmarkCollectPart = 'splash' | 'splash-mark' | 'card' | 'streak' | 'mark'

/** The box a card is shown in, in px. */
export type BookmarkCollectSlotSize = { width: number; height: number }

export type BookmarkCollectHandle = {
  /** Splash, stack the cards, pull them into the bookmark. Resolves on the last frame. */
  play: () => Promise<void>
}

export type BookmarkCollectProps = Omit<ComponentProps<'div'>, 'ref'> & {
  /**
   * The cards, one per child: an `<img>`, a `BookmarkCollectCard`, any element. They fill the same
   * slots in order and repeat as needed, so the motion is identical for every kind and count.
   * Without children it shows gradient cards.
   */
  children?: ReactNode
  /** Text on the grey button. @default 'Play splash' */
  buttonLabel?: ReactNode
  /** Hide the built-in button when you drive it through `ref`. @default true */
  showButton?: boolean
  onStateChange?: (state: BookmarkCollectState) => void
  ref?: Ref<BookmarkCollectHandle>
}

export type BookmarkCollectCardProps = Omit<ComponentProps<'div'>, 'children'> & {
  /**
   * Lay the content out at this width in px and scale it down to the slot, so a full-size card
   * keeps its own type sizes and spacing. Without it the content fills the slot at 1:1.
   */
  contentWidth?: number
  /** Content, or a function that gets the size it is laid out at, for cards with fixed sizes. */
  children?: ReactNode | ((size: BookmarkCollectSlotSize) => ReactNode)
}
