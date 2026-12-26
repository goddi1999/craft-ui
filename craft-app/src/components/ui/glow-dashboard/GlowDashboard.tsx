import { GlowStage } from '@/components/ui/glow-reveal'
import { cn } from '@/lib/utils'

import { LiveCard, MetricCard, PagesCard, SourcesCard, TrafficCard } from './glow-dashboard-cards'
import { DashboardHeading, DashboardSidebar, DashboardTopBar } from './glow-dashboard-chrome'
import { METRICS } from './glow-dashboard.data'
import type { GlowDashboardProps } from './glow-dashboard.types'

/**
 * An analytics dashboard that builds itself out of light, row by row. It is always dark: the glow
 * needs it. It fits its own width, and drops the sidebar when there is no room for it.
 */
export function GlowDashboard({ className, ...stage }: GlowDashboardProps) {
  return (
    <div className={cn('dark @container w-full bg-background text-foreground', className)}>
      <GlowStage data-slot="glow-dashboard" className="flex" {...stage}>
        <DashboardSidebar className="hidden w-44 shrink-0 @4xl:block" />
        <div className="min-w-0 flex-1">
          <DashboardTopBar />
          <div className="flex flex-col gap-3 p-4">
            <DashboardHeading />
            <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-5 @3xl:gap-px">
              {METRICS.map((metric, index) => (
                <MetricCard
                  key={metric.label}
                  metric={metric}
                  item={index}
                  className={cn(
                    'last:col-span-2 @3xl:last:col-span-1',
                    '@3xl:rounded-none @3xl:first:rounded-l-xl @3xl:last:rounded-r-xl',
                  )}
                />
              ))}
            </div>
            <div className="grid gap-3 @3xl:grid-cols-[1.4fr_1fr]">
              <TrafficCard />
              <LiveCard />
              <PagesCard />
              <SourcesCard />
            </div>
          </div>
        </div>
      </GlowStage>
    </div>
  )
}
