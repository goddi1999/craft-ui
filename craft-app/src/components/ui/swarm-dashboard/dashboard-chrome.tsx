import { Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import type { DashboardAction } from './swarm-dashboard.types'

type DashboardSidebarProps = {
  brand: string
  items: readonly string[]
  active: string
  onChange: (item: string) => void
}

/** Dark in both themes. A column at the side, or one row on top when there is little room. */
export function DashboardSidebar({ brand, items, active, onChange }: DashboardSidebarProps) {
  return (
    <aside
      data-slot="dashboard-sidebar"
      data-swarm="box"
      className="dark flex items-center gap-3 bg-sidebar px-3 py-3 text-sidebar-foreground @3xl:w-52 @3xl:shrink-0 @3xl:flex-col @3xl:items-stretch @3xl:gap-4 @3xl:border-r @3xl:border-sidebar-border @3xl:py-5"
    >
      <span data-swarm="text" className="w-fit px-2 font-semibold">
        {brand}
      </span>
      <nav
        aria-label={brand}
        className="flex min-w-0 gap-0.5 overflow-x-auto p-0.5 @3xl:flex-col @3xl:overflow-visible"
      >
        {items.map((item) => (
          <button
            key={item}
            type="button"
            aria-current={item === active ? 'page' : undefined}
            onClick={() => onChange(item)}
            data-swarm={item === active ? 'box' : undefined}
            className={cn(
              'shrink-0 rounded-md px-2 py-1.5 text-left text-sm transition-[background-color,color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring active:scale-[0.98]',
              item === active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground/70 hover:text-sidebar-foreground',
            )}
          >
            <span data-swarm="text" className="block w-fit">
              {item}
            </span>
          </button>
        ))}
      </nav>
    </aside>
  )
}

type DashboardTopBarProps = {
  query: string
  onQueryChange: (query: string) => void
  action?: DashboardAction
}

export function DashboardTopBar({ query, onQueryChange, action }: DashboardTopBarProps) {
  return (
    <header
      data-slot="dashboard-top-bar"
      data-swarm="box"
      className="flex items-center gap-3 border-b border-border bg-card px-4 py-3 @3xl:px-6"
    >
      <div
        data-swarm="box"
        className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-input bg-background px-2.5 transition-[border-color,box-shadow] duration-150 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 @3xl:max-w-80"
      >
        <span data-swarm="media" aria-hidden className="shrink-0 text-muted-foreground">
          <Search className="size-4" />
        </span>
        <Input
          data-swarm="text"
          type="search"
          aria-label="Search projects"
          placeholder="Search projects…"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
      </div>
      {action ? (
        <Button
          data-swarm="box"
          onClick={action.onClick}
          className="bg-(--accent-fill) text-(--accent-ink) transition-[background-color,scale] duration-150 ease-out hover:bg-(--accent-fill)/90 active:scale-[0.97]"
        >
          <span data-swarm="text">{action.label}</span>
        </Button>
      ) : null}
    </header>
  )
}
