import { INDENT, ROW_PAD } from './tree-sidebar.constants'
import type { TreeSidebarNode, TreeSidebarRow } from './tree-sidebar.types'

export function isGroup(node: TreeSidebarNode) {
  return node.children !== undefined
}

/** Every group id in the tree, for the default "all open" state. */
export function groupIds(nodes: TreeSidebarNode[]): string[] {
  return nodes.flatMap((node) => (isGroup(node) ? [node.id, ...groupIds(node.children ?? [])] : []))
}

/** The rows a keyboard can reach: groups that are folded hide their children. */
export function visibleRows(
  nodes: TreeSidebarNode[],
  open: ReadonlySet<string>,
  depth = 0,
  parentId: string | null = null,
  continues: boolean[] = [],
): TreeSidebarRow[] {
  return nodes.flatMap((node, index) => {
    const row: TreeSidebarRow = {
      node,
      depth,
      parentId,
      continues: depth === 0 ? [] : [...continues, index < nodes.length - 1],
      posInSet: index + 1,
      setSize: nodes.length,
    }
    if (!isGroup(node) || !open.has(node.id)) return [row]
    return [row, ...visibleRows(node.children ?? [], open, depth + 1, node.id, row.continues)]
  })
}

/** x of the chevron centre at a depth; a child's guide drops from its parent's. */
export function chevronCentre(depth: number) {
  return ROW_PAD + depth * INDENT + 12
}
