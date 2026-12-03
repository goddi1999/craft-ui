import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, Ellipsis, Plus } from 'lucide-react'
import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import {
  CHEVRON_COLUMN,
  CHEVRON_MS,
  FOLD_TRANSITION,
  HIGHLIGHT_IN_MS,
  HIGHLIGHT_OUT_MS,
  INDENT,
  ROW_HEIGHT,
  ROW_PAD,
} from './tree-sidebar.constants'
import type { TreeSidebarNode, TreeSidebarProps } from './tree-sidebar.types'
import { groupIds, isGroup, visibleRows } from './tree-sidebar.utils'
import { NodeIcon, RowGuides } from './tree-sidebar-parts'

// the top-level rows' own children hang straight under them in the reference; guides start one level in
const GUIDES_FROM_DEPTH = 2

/**
 * A file-tree sidebar. The row under the pointer (or keyboard focus) lights up with a rounded
 * highlight and its + and … actions; chevrons fold groups. Arrow keys walk the tree.
 */
export function TreeSidebar({
  items,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  onSelect,
  onAdd,
  onMore,
  label = 'Pages',
  className,
  style,
  onKeyDown,
  ...props
}: TreeSidebarProps) {
  const reduced = useReducedMotion() ?? false
  const [innerExpanded, setInnerExpanded] = useState(() => defaultExpanded ?? groupIds(items))
  const expandedList = expandedProp ?? innerExpanded
  const open = useMemo(() => new Set(expandedList), [expandedList])
  const rows = useMemo(() => visibleRows(items, open), [items, open])
  const [focusId, setFocusId] = useState<string | null>(null)
  // the one row that is in the tab order: the last focused one, or the first
  const tabId = rows.some((row) => row.node.id === focusId) ? focusId : (rows[0]?.node.id ?? null)
  const itemRefs = useRef(new Map<string, HTMLLIElement>())

  const setOpen = (id: string, next: boolean) => {
    if (open.has(id) === next) return
    const updated = next ? [...expandedList, id] : expandedList.filter((value) => value !== id)
    if (expandedProp === undefined) setInnerExpanded(updated)
    onExpandedChange?.(updated)
  }

  const activate = (node: TreeSidebarNode) => {
    setFocusId(node.id)
    if (isGroup(node)) setOpen(node.id, !open.has(node.id))
    else onSelect?.(node)
  }

  const focusRow = (id: string | undefined) => {
    if (!id) return
    setFocusId(id)
    itemRefs.current.get(id)?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event)
    // only the rows walk the tree; the action buttons keep their own keys
    const target = event.target as HTMLElement
    if (target.getAttribute('role') !== 'treeitem') return
    const at = rows.findIndex((row) => row.node.id === target.dataset.id)
    const row = rows[at]
    if (!row) return
    const { node } = row
    const handled = () => event.preventDefault()
    switch (event.key) {
      case 'ArrowDown':
        handled()
        focusRow(rows[at + 1]?.node.id)
        break
      case 'ArrowUp':
        handled()
        focusRow(rows[at - 1]?.node.id)
        break
      case 'Home':
        handled()
        focusRow(rows[0]?.node.id)
        break
      case 'End':
        handled()
        focusRow(rows[rows.length - 1]?.node.id)
        break
      case 'ArrowRight':
        handled()
        if (!isGroup(node)) break
        if (!open.has(node.id)) setOpen(node.id, true)
        else focusRow(node.children?.[0]?.id)
        break
      case 'ArrowLeft':
        handled()
        if (isGroup(node) && open.has(node.id)) setOpen(node.id, false)
        else focusRow(row.parentId ?? undefined)
        break
      case 'Enter':
      case ' ':
        handled()
        activate(node)
        break
    }
  }

  const renderBranch = (nodes: TreeSidebarNode[], depth: number, continues: boolean[]) =>
    nodes.map((node, index) => {
      const group = isGroup(node)
      const isOpen = group && open.has(node.id)
      const chain = depth === 0 ? [] : [...continues, index < nodes.length - 1]
      const focusable = node.id === tabId
      const start = ROW_PAD + depth * INDENT
      return (
        <li
          key={node.id}
          ref={(element) => {
            if (element) itemRefs.current.set(node.id, element)
            else itemRefs.current.delete(node.id)
          }}
          role="treeitem"
          data-id={node.id}
          aria-level={depth + 1}
          aria-posinset={index + 1}
          aria-setsize={nodes.length}
          aria-expanded={group ? isOpen : undefined}
          tabIndex={focusable ? 0 : -1}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusId(node.id)
          }}
          className="group/item outline-none"
        >
          <div
            data-row
            onClick={() => activate(node)}
            className="group/row relative flex cursor-default items-center pr-2 select-none"
            style={{ height: ROW_HEIGHT }}
          >
            <RowGuides depth={depth} continues={chain} first={index === 0} fromDepth={GUIDES_FROM_DEPTH} />
            {/* the highlight starts at the row's own chevron, so deeper rows light up further in */}
            <span
              aria-hidden
              data-highlight
              className="pointer-events-none absolute inset-y-0.5 right-0 rounded-[10px] bg-foreground/[0.07] opacity-0 transition-opacity [transition-duration:var(--hl-out)] ease-out group-hover/row:opacity-100 group-hover/row:[transition-duration:var(--hl-in)]"
              style={{ left: start - 4 }}
            />
            <span
              data-label
              className="relative flex min-w-0 flex-1 items-center text-muted-foreground group-hover/row:text-foreground"
              style={{ paddingLeft: start }}
            >
              {group ? (
                <span aria-hidden className="flex shrink-0 justify-center" style={{ width: CHEVRON_COLUMN }}>
                  <ChevronDown
                    className={cn('size-3.5 transition-transform ease-out', !isOpen && '-rotate-90')}
                    style={{ transitionDuration: `${reduced ? 0 : CHEVRON_MS}ms` }}
                    strokeWidth={2}
                  />
                </span>
              ) : null}
              <span className="flex shrink-0 justify-center" style={{ width: CHEVRON_COLUMN }}>
                <NodeIcon node={node} />
              </span>
              <span className="ml-1 truncate text-[14px] font-medium tracking-[-0.01em] group-hover/row:font-semibold">
                {node.label}
              </span>
            </span>
            <span data-actions className="relative ml-2 flex shrink-0 items-center gap-0.5 text-foreground/70 opacity-0 transition-opacity [transition-duration:var(--hl-out)] ease-out group-hover/row:opacity-100 group-hover/row:[transition-duration:var(--hl-in)] has-focus-visible:opacity-100">
              {group && onAdd ? (
                <RowAction label={`Add to ${node.label}`} focusable={focusable} onPress={() => onAdd(node)}>
                  <Plus className="size-3.5" strokeWidth={2} />
                </RowAction>
              ) : null}
              {onMore ? (
                <RowAction label={`More for ${node.label}`} focusable={focusable} onPress={() => onMore(node)}>
                  <Ellipsis className="size-3.5" strokeWidth={2} />
                </RowAction>
              ) : null}
            </span>
          </div>
          {group ? (
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.ul
                  role="group"
                  className="overflow-hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={reduced ? { duration: 0 } : FOLD_TRANSITION}
                >
                  {renderBranch(node.children ?? [], depth + 1, chain)}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          ) : null}
        </li>
      )
    })

  return (
    <ul
      role="tree"
      aria-label={label}
      data-slot="tree-sidebar"
      {...props}
      onKeyDown={handleKeyDown}
      className={cn(
        'w-full min-w-0 py-1 text-foreground',
        // keyboard focus lights the row up the same way the pointer does
        '[&_li:focus-visible>[data-row]>[data-highlight]]:opacity-100 [&_li:focus-visible>[data-row]>[data-highlight]]:ring-2 [&_li:focus-visible>[data-row]>[data-highlight]]:ring-ring/50',
        '[&_li:focus-visible>[data-row]>[data-actions]]:opacity-100 [&_li:focus-visible>[data-row]>[data-label]]:text-foreground',
        className,
      )}
      style={
        {
          '--hl-in': `${reduced ? 0 : HIGHLIGHT_IN_MS}ms`,
          '--hl-out': `${reduced ? 0 : HIGHLIGHT_OUT_MS}ms`,
          ...style,
        } as CSSProperties
      }
    >
      {renderBranch(items, 0, [])}
    </ul>
  )
}

function RowAction({
  label,
  focusable,
  onPress,
  children,
}: {
  label: string
  focusable: boolean
  onPress: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      tabIndex={focusable ? 0 : -1}
      onClick={(event) => {
        event.stopPropagation()
        onPress()
      }}
      className="flex size-6 items-center justify-center rounded-md transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-foreground/[0.08] focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
    >
      {children}
    </button>
  )
}
