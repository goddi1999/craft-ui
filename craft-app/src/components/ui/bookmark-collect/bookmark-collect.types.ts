import type { ComponentProps, ReactNode, Ref } from 'react'

export type BookmarkCollectState = 'idle' | 'playing' | 'done'

export type BookmarkCollectHandle = {
  /** Splash, stack the cards, pull them into the bookmark. Resolves on the last frame. */
  play: () => Promise<void>
}

export type BookmarkCollectProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** Text on the grey button. @default 'Play splash' */
  buttonLabel?: ReactNode
  /** Hide the built-in button when you drive it through `ref`. @default true */
  showButton?: boolean
  onStateChange?: (state: BookmarkCollectState) => void
  ref?: Ref<BookmarkCollectHandle>
}
