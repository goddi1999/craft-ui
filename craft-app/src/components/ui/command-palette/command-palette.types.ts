import type { ComponentProps, ComponentType, ReactNode } from 'react'

export type CommandPaletteItem = {
  id: string
  label: string
  icon: ComponentType<{ className?: string }>
  /** One letter, pressed with ⌘ or Ctrl. */
  shortcut?: string
  /** Opens out of the button. Without a panel a press only calls `onSelect`. */
  panel?: ReactNode
  /** Draws a line before this item. */
  startsGroup?: boolean
}

export type CommandSearchItem = {
  id: string
  label: string
  detail?: string
  icon?: ComponentType<{ className?: string }>
  /** Extra words that also find this item. */
  keywords?: string
}

export type CommandSearchScope = {
  id: string
  label: string
  placeholder: string
  groups: readonly { label: string; items: readonly CommandSearchItem[] }[]
}

export type CommandPaletteSearch = {
  label: string
  /** One letter, pressed with ⌘ or Ctrl. */
  shortcut?: string
  /** What the field searches. With more than one, a switch appears above the results. */
  scopes: readonly CommandSearchScope[]
  /** Called after the bar has started to close the search. */
  onRun: (item: CommandSearchItem) => void
  emptyTitle?: string
  emptyDescription?: string
}

export type CommandPaletteProps = Omit<ComponentProps<'div'>, 'onSelect' | 'children'> & {
  items: readonly CommandPaletteItem[]
  /** The round button beside the bar. The bar becomes its input, the panel shows what was found. */
  search: CommandPaletteSearch
  /** The page the user is on. */
  activeId?: string
  /** Called for items without a panel. */
  onSelect?: (id: string) => void
  /** Plays the entrance when the bar first comes on screen. */
  playsIntro?: boolean
  closeLabel?: string
  hideLabel?: string
  showLabel?: string
}
