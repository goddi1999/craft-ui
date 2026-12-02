import { FileText, Folder, Link, RectangleEllipsis } from 'lucide-react'
import type { ReactNode } from 'react'

import { ELBOW_RADIUS, ELBOW_WIDTH } from './tree-sidebar.constants'
import type { TreeSidebarIcon, TreeSidebarNode } from './tree-sidebar.types'
import { chevronCentre, isGroup } from './tree-sidebar.utils'

const ICONS: Record<TreeSidebarIcon, typeof Folder> = {
  version: RectangleEllipsis,
  group: Folder,
  link: Link,
  page: FileText,
}

/** The row's icon: a built-in by name, or whatever node was passed. */
export function NodeIcon({ node }: { node: TreeSidebarNode }) {
  const icon: TreeSidebarIcon | ReactNode = node.icon ?? (isGroup(node) ? 'group' : 'page')
  if (typeof icon === 'string' && icon in ICONS) {
    const Icon = ICONS[icon as TreeSidebarIcon]
    return <Icon aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
  }
  return <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">{icon}</span>
}

/**
 * The indent guides of one row: straight lines for every ancestor that has more siblings
 * below, and a rounded elbow from the parent's chevron into this row.
 */
export function RowGuides({
  depth,
  continues,
  first,
  fromDepth,
}: {
  depth: number
  continues: boolean[]
  first: boolean
  fromDepth: number
}) {
  if (depth < fromDepth) return null
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {continues.map((more, index) => {
        // continues[index] is about the chain member at depth index + 1, whose guide hangs off depth index
        const level = index + 1
        if (level < fromDepth || !more) return null
        const own = level === depth
        return (
          <span
            key={level}
            className="absolute bottom-0 w-px bg-foreground/15"
            style={{ left: chevronCentre(level - 1), top: own && first ? 3 : 0 }}
          />
        )
      })}
      <span
        className="absolute border-b border-l border-foreground/15"
        style={{
          left: chevronCentre(depth - 1),
          top: first ? 3 : 0,
          bottom: '50%',
          height: 'auto',
          width: ELBOW_WIDTH,
          borderBottomLeftRadius: ELBOW_RADIUS,
        }}
      />
    </span>
  )
}
