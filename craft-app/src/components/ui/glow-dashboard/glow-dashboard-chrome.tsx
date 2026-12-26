import { Hexagon, Moon, PanelLeft, Plus, Search, Settings } from 'lucide-react'

import { GlowReveal } from '@/components/ui/glow-reveal'
import { cn } from '@/lib/utils'

import { ACTIVE_NAV, DASHBOARD_NAV, PAGES_NAV, TABS } from './glow-dashboard.data'
import type { NavItem } from './glow-dashboard.types'

function NavGroup({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div>
      <p className="px-2 pb-1.5 text-[10px] text-muted-foreground">{title}</p>
      <ul className="flex flex-col gap-0.5">
        {items.map(({ label, icon: Icon, tag }) => (
          <li
            key={label}
            aria-current={label === ACTIVE_NAV ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] font-medium',
              label === ACTIVE_NAV && 'bg-sidebar-accent',
              tag === 'Soon' && 'text-muted-foreground',
            )}
          >
            <Icon aria-hidden className="size-3" />
            {label}
            {tag ? (
              <span
                className={cn(
                  'ml-auto rounded-full px-1.5 py-px text-[9px]',
                  tag === 'New'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {tag}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function DashboardSidebar({ className }: { className?: string }) {
  return (
    <GlowReveal row={0} className={className}>
      <div className="flex h-full flex-col gap-4 bg-sidebar p-3 text-sidebar-foreground">
        <p className="flex items-center gap-2 px-2 pt-1 text-xs font-semibold">
          <Hexagon aria-hidden className="size-3.5" />
          Harbour
        </p>
        <span className="flex items-center gap-1.5 rounded-md bg-primary px-2 py-1.5 text-[11px] font-medium text-primary-foreground">
          <Plus aria-hidden className="size-3" />
          New report
        </span>
        <NavGroup title="Dashboards" items={DASHBOARD_NAV} />
        <NavGroup title="Pages" items={PAGES_NAV} />
        <div className="mt-auto flex items-center gap-2 px-2 pt-2">
          <Initials />
          <span className="min-w-0 text-[11px] leading-tight">
            <span className="block truncate font-medium">Nora Lindt</span>
            <span className="block truncate text-muted-foreground">Growth</span>
          </span>
        </div>
      </div>
    </GlowReveal>
  )
}

function Initials() {
  return (
    <span
      aria-hidden
      className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[9px] font-semibold"
    >
      NL
    </span>
  )
}

export function DashboardTopBar() {
  return (
    <GlowReveal row={1}>
      <div className="flex h-11 items-center gap-3 border-b border-border bg-background px-4 text-[11px] text-muted-foreground">
        <PanelLeft aria-hidden className="size-3.5" />
        <span className="flex items-center gap-1.5">
          <Search aria-hidden className="size-3" />
          Search
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-primary-foreground">
          {[Settings, Moon].map((Icon, index) => (
            <span
              key={index}
              aria-hidden
              className="grid size-6 place-items-center rounded-md bg-primary"
            >
              <Icon className="size-3" />
            </span>
          ))}
          <span className="text-foreground">
            <Initials />
          </span>
        </span>
      </div>
    </GlowReveal>
  )
}

export function DashboardHeading() {
  return (
    <div className="flex flex-col gap-2">
      <GlowReveal row={2} className="-mx-2 rounded-md">
        <div className="px-2 py-1">
          <h2 className="text-lg font-semibold tracking-tight">Good morning, Nora</h2>
          <p className="text-[11px] text-muted-foreground">
            Visits, engagement and conversion on one page.
          </p>
        </div>
      </GlowReveal>
      <GlowReveal row={2.25} className="rounded-md">
        <div className="flex items-center justify-between gap-3 text-[11px] font-medium">
          <ul className="flex min-w-0 overflow-hidden rounded-md bg-muted p-0.5 text-muted-foreground">
            {TABS.map((tab, index) => (
              <li
                key={tab}
                className={cn(
                  'rounded-[5px] px-2 py-1',
                  index === 0 && 'bg-background text-foreground',
                )}
              >
                {tab}
              </li>
            ))}
          </ul>
          <span className="hidden rounded-md border border-border px-2 py-1 whitespace-nowrap @2xl:block">
            Last 4 weeks
          </span>
        </div>
      </GlowReveal>
    </div>
  )
}
