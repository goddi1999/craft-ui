import type { ComponentProps, ReactNode } from 'react'

/** The built-in icons. Pass a node instead for your own. */
export type TreeSidebarIcon = 'version' | 'group' | 'link' | 'page'

export type TreeSidebarNode = {
  id: string
  label: string
  /** A built-in icon name or your own node. @default 'group' with children, 'page' without */
  icon?: TreeSidebarIcon | ReactNode
  /** Child rows. A node with children (even an empty array) is a group that folds. */
  children?: TreeSidebarNode[]
}

/**
 * A file-tree sidebar with curved indent guides. The row under the pointer gets a rounded
 * highlight that cross-fades from row to row and shows + and … actions; groups fold with
 * their chevron. Built from a screen recording of a docs editor sidebar.
 */
export type TreeSidebarProps = Omit<ComponentProps<'ul'>, 'children' | 'onSelect'> & {
  /** The tree, top level first. */
  items: TreeSidebarNode[]
  /** Open group ids, when controlled. */
  expanded?: string[]
  /** Open group ids at first, when uncontrolled. @default every group */
  defaultExpanded?: string[]
  /** Called with the open ids whenever a group folds or unfolds. */
  onExpandedChange?: (expanded: string[]) => void
  /** Called when a row without children is clicked or chosen with Enter. */
  onSelect?: (node: TreeSidebarNode) => void
  /** Called from a group's + button. Without it groups show no + button. */
  onAdd?: (node: TreeSidebarNode) => void
  /** Called from a row's … button. Without it rows show no … button. */
  onMore?: (node: TreeSidebarNode) => void
  /** Accessible name of the tree. @default 'Pages' */
  label?: string
}

/** One visible row, with what the guides need to know about its ancestors. */
export type TreeSidebarRow = {
  node: TreeSidebarNode
  depth: number
  parentId: string | null
  /** Per ancestor level 1..depth: whether that ancestor (or the row itself, last) has a sibling below it. */
  continues: boolean[]
  posInSet: number
  setSize: number
}
