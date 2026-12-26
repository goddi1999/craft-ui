import type { CSSProperties } from 'react'

import { Segmented } from '@/components/ui/segmented-control'
import { SwarmStage } from '@/components/ui/swarm-build'
import { PALETTE, readableOn } from '@/lib/colors'
import { cn } from '@/lib/utils'

import { EventsCard, MetricCard, ProjectCard, TrendCard } from './dashboard-cards'
import { DashboardSidebar, DashboardTopBar } from './dashboard-chrome'
import type { SwarmDashboardProps } from './swarm-dashboard.types'
import { useProjectSearch } from './use-project-search'

/** A project dashboard that a crew of multiplayer cursors builds in front of you. */
export function SwarmDashboard({
  brand,
  mark,
  nav,
  activeNav,
  onNavChange,
  title,
  description,
  action,
  periods,
  period,
  onPeriodChange,
  metrics,
  trend,
  events,
  projects,
  accent = 'indigo',
  className,
  style,
  ...stage
}: SwarmDashboardProps) {
  const { query, setQuery, found } = useProjectSearch(projects)
  const fill = PALETTE[accent]
  const letter = (
    <span className="grid size-15 place-items-center rounded-2xl bg-foreground/15 text-3xl font-bold text-background">
      {brand[0]}
    </span>
  )

  return (
    <SwarmStage
      data-slot="swarm-dashboard"
      className={cn('@container w-full bg-muted text-foreground dark:bg-background', className)}
      style={{ '--accent-fill': fill, '--accent-ink': readableOn(fill), ...style } as CSSProperties}
      mark={mark ?? letter}
      {...stage}
    >
      <div className="overflow-hidden rounded-[inherit] @3xl:flex">
        <DashboardSidebar brand={brand} items={nav} active={activeNav} onChange={onNavChange} />
        <div className="min-w-0 flex-1">
          <DashboardTopBar query={query} onQueryChange={setQuery} action={action} />
          {/* The room at the bottom keeps the last cards clear of the progress bar. */}
          <div className="flex flex-col gap-4 px-4 pt-6 pb-20 @3xl:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h2
                  data-swarm="text"
                  data-swarm-snap
                  className="w-fit text-[32px] leading-tight font-semibold tracking-tight"
                >
                  {title}
                </h2>
                <p
                  data-swarm="text"
                  data-swarm-snap
                  className="mt-1 w-fit max-w-md text-muted-foreground"
                >
                  {description}
                </p>
              </div>
              <div data-swarm="media" className="rounded-full">
                <Segmented
                  label="Period"
                  options={periods.map((value) => ({ value, label: value }))}
                  value={period}
                  onValueChange={onPeriodChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 @3xl:gap-4 @4xl:grid-cols-4">
              {metrics.map((metric) => (
                <MetricCard key={metric.id} metric={metric} />
              ))}
            </div>
            <div className="grid gap-3 @3xl:gap-4 @4xl:grid-cols-[1.6fr_1fr]">
              <TrendCard trend={trend} />
              <EventsCard title="Activity" events={events} />
            </div>
            <div className="grid gap-3 @xl:grid-cols-3 @3xl:gap-4">
              {found.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
            <p role="status" className="text-sm text-muted-foreground empty:hidden">
              {found.length === 0 ? `No project matches “${query}”.` : null}
            </p>
          </div>
        </div>
      </div>
    </SwarmStage>
  )
}
