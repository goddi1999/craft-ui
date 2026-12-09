import type { ComponentProps, ReactNode } from 'react'

export type TunnelGalleryItem = {
  id: string
  src: string
  title: string
  /** A second line in the caption, e.g. who made it. */
  subtitle?: string
}

export type TunnelGalleryProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Dealt onto the screens along both walls and repeated as the corridor loops. */
  items: readonly TunnelGalleryItem[]
  /** The word painted on the floor every few steps; empty hides it. @default 'THINK' */
  floorText?: string
  /** Walking pace while idle, in px per second; 0 stands still. Off under reduced motion. @default 70 */
  speed?: number
  /** Screen pairs along each wall before the corridor repeats. @default 16 */
  length?: number
  /** Height of the stage in px. @default 560 */
  height?: number
  /**
   * A screen was pressed (or Enter on the highlighted one). Its photo flies to the middle of the
   * viewport either way, with × to send it back.
   */
  onItemOpen?: (item: TunnelGalleryItem) => void
  /**
   * Filters by title (every word, any order). After `searchDelay` ms of quiet the matching photos
   * fly out of their screens into a stack in the middle, which swipes left and right; clearing it
   * flies them home.
   */
  query?: string
  /** A search field (or anything) floated at the top of the corridor, e.g. `<Ai01 fullWidth />`. */
  search?: ReactNode
  /** @default 280 */
  searchDelay?: number
  /** Most results stacked at once. @default 10 */
  maxResults?: number
  /** Names the highlighted (or hovered) screen at the bottom. @default true */
  showCaption?: boolean
  /** Accessible name of the gallery. @default 'Gallery' */
  label?: string
}

/** One screen on a wall, in corridor space (px); `z` is where it sits when the walk starts. */
export type TunnelScreen = {
  key: string
  item: TunnelGalleryItem
  side: -1 | 1
  x: number
  y: number
  z: number
  width: number
  height: number
}
