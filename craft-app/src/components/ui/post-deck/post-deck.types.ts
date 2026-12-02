import type { ComponentProps } from 'react'

export type PostDeckPost = {
  id: string
  title: string
  /** One line under the title. */
  excerpt?: string
  /** ISO date, e.g. '2024-11-12'. Places the post on the timeline. */
  date: string
  image: string
  /** @default '' (the title says what the post is) */
  imageAlt?: string
}

export type PostDeckView = 'stack' | 'list'

/**
 * Blog posts as a deck of cards in perspective, newest in front, older ones peeking above.
 * Scroll, use the arrow keys or drag the timeline to move through it. A toggle switches to
 * a list, where hovering a row floats its image beside the cursor.
 */
export type PostDeckProps = Omit<ComponentProps<'section'>, 'children' | 'onSelect'> & {
  /** Newest first. */
  posts: PostDeckPost[]
  /** Post in front at first. @default 0 */
  defaultIndex?: number
  /** @default 'stack' */
  defaultView?: PostDeckView
  /** @default 'light' */
  theme?: 'light' | 'dark'
  /** Called when the front card or a list row is opened. */
  onOpen?: (post: PostDeckPost, index: number) => void
  /** Called whenever a different post comes to the front. */
  onIndexChange?: (index: number) => void
  /** Line in the bottom-left corner of the stack. @default 'Scroll or drag timeline' */
  hint?: string
}
