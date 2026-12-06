import type { ComponentProps } from 'react'

export type MasonryItem = {
  id: string
  src: string
  /** Intrinsic size; only the ratio matters. It reserves the card's height before the image loads. */
  width: number
  height: number
  title: string
  author?: string
  category?: string
}

/** Each part of a card, shown by default. */
export type MasonryCardParts = {
  /** The title under the image. */
  title: boolean
  /** The author line under the title and the author chip in the hover overlay. */
  author: boolean
  /** The category chip in the hover overlay. */
  category: boolean
  /** The Save button in the hover overlay. */
  save: boolean
  /** The copy-link button (also needs `onCopyLink`). */
  copyLink: boolean
  /** The expand button (also needs `onItemOpen`). */
  expand: boolean
}

export type MasonryGalleryProps = Omit<ComponentProps<'div'>, 'children'> & {
  items: readonly MasonryItem[]
  /** Columns are as many as fit at this width, between 2 and `maxColumns`. @default 220 */
  minColumnWidth?: number
  /** @default 6 */
  maxColumns?: number
  /** Space between cards and columns, in px. @default 16 */
  gap?: number
  /** More items can be fetched; the gallery calls `onLoadMore` as the end nears. @default false */
  hasMore?: boolean
  /** Fetch the next page. The gallery shows placeholders until the promise settles. */
  onLoadMore?: () => void | Promise<void>
  /** How far before the end to start fetching, in px. @default 800 */
  loadAhead?: number
  /** Saved items, controlled. Leave out to keep saves inside the gallery. */
  savedIds?: ReadonlySet<string>
  onSavedChange?: (id: string, saved: boolean) => void
  /** A card was clicked or its expand button pressed, e.g. to open a lightbox. */
  onItemOpen?: (item: MasonryItem) => void
  /** The copy-link button was pressed. Leave out to hide it. */
  onCopyLink?: (item: MasonryItem) => void
  /** Hide parts of every card, e.g. `{ title: false, save: false }`. All shown by default. */
  show?: Partial<MasonryCardParts>
}

export type MasonryCardProps = {
  item: MasonryItem
  saved: boolean
  show: MasonryCardParts
  /** Order within its batch, for the entrance stagger. */
  enterIndex: number
  onToggleSave: () => void
  onOpen?: () => void
  onCopyLink?: () => void
}
