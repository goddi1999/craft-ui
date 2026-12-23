import { cn } from '@/lib/utils'

import { NODE_TREE_VIEWS, VIEW_LABELS } from './node-tree.constants'
import type { NodeTreeView } from './node-tree.types'

type ViewBarProps = {
  view: NodeTreeView
  onSelect: (view: NodeTreeView) => void
}

/** One button for each angle. */
export function ViewBar({ view, onSelect }: ViewBarProps) {
  return (
    <div
      role="group"
      aria-label="Camera angle"
      className="absolute inset-x-0 bottom-5 mx-auto flex w-fit gap-0.5 rounded-full bg-white p-1 shadow-[0_1px_3px_rgba(0,0,0,0.08),0_8px_24px_-8px_rgba(0,0,0,0.16)] dark:bg-[#29292d]"
    >
      {NODE_TREE_VIEWS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === view}
          onClick={() => onSelect(option)}
          className={cn(
            'h-9 rounded-full px-3.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'transition-[background-color,color,scale] duration-150 ease-out active:scale-[0.97]',
            option === view
              ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
              : 'text-[#66666c] dark:text-[#a5a5ab] [@media(hover:hover)]:hover:text-foreground',
          )}
        >
          {VIEW_LABELS[option]}
        </button>
      ))}
    </div>
  )
}
