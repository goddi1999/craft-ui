import type { ComponentProps } from 'react'

import type { ClipPathTab } from '@/components/ui/clip-path-tabs'

/** One place the nav leads to: `{ id, label, icon }`. */
export type IslandNavItem = ClipPathTab

export type IslandNavProps = Omit<ComponentProps<'nav'>, 'children' | 'defaultValue'> & {
  items: readonly IslandNavItem[]
  /** Controlled active item id. Pair with `onValueChange`. */
  value?: string
  /** Starting item when uncontrolled. Defaults to the first. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /**
   * Folds the nav down to the active item and a "more" button. It opens again while the mouse
   * or the keyboard focus is on it. `useScrollCompact` gives this from a scroll direction.
   * @default false
   */
  compact?: boolean
  /** What the "more" button is called. @default 'Show all sections' */
  moreLabel?: string
}
