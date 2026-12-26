import { ArrowDownRight, ArrowUpRight, RotateCw } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { GlowReveal } from '@/components/ui/glow-reveal'
import { cn } from '@/lib/utils'

import {
  COUNTRIES,
  LIVE_MINUTES,
  PAGE_ROWS,
  SOURCES,
  TRAFFIC,
  TRAFFIC_LIMIT,
} from './glow-dashboard.data'
import type { Metric } from './glow-dashboard.types'

type CardProps = {
  title: string
  row: number
  item?: number
  className?: string
  children: ReactNode
}

/** A card whose refresh button builds it again out of the same light. */
export function DashboardCard({ title, row, item, className, children }: CardProps) {
  const [refreshes, setRefreshes] = useState(0)

  return (
    <GlowReveal
      row={row}
      item={item}
      playKey={refreshes}
      role="group"
      aria-label={title}
      className={cn('min-w-0 rounded-xl', className)}
    >
      <div className="flex h-full flex-col rounded-[inherit] bg-card p-3.5 text-card-foreground">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-xs font-medium">{title}</h3>
          <button
            type="button"
            aria-label={`Refresh ${title}`}
            onClick={() => setRefreshes((count) => count + 1)}
            className="relative -my-1 -mr-1 grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-[color,scale] duration-150 ease-out after:absolute after:-inset-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94]"
          >
            <RotateCw className="size-3" />
          </button>
        </div>
        {children}
      </div>
    </GlowReveal>
  )
}

export function MetricCard({
  metric,
  item,
  className,
}: {
  metric: Metric
  item: number
  className?: string
}) {
  const isUp = metric.change >= 0
  const Arrow = isUp ? ArrowUpRight : ArrowDownRight

  return (
    <DashboardCard title={metric.label} row={3} item={item} className={className}>
      <div className="mt-2 flex items-center justify-between gap-1">
        <span className="text-lg font-medium tracking-tight tabular-nums">{metric.value}</span>
        <span
          className={cn(
            'flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums',
            isUp ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400',
          )}
        >
          <Arrow aria-hidden className="size-2.5" />
          <span className="sr-only">{isUp ? 'up' : 'down'}</span>
          {Math.abs(metric.change).toFixed(1)}%
        </span>
      </div>
      <p className="mt-2 truncate text-[11px] text-muted-foreground">
        from <span className="font-medium text-foreground">{metric.before}</span>
      </p>
    </DashboardCard>
  )
}

const toPath = (values: number[]) =>
  values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100
      const y = 50 - (value / TRAFFIC_LIMIT) * 50
      return `${index ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join('')

export function TrafficCard() {
  return (
    <DashboardCard title="Traffic quality" row={4}>
      <div className="mt-3 flex min-h-48 flex-1 gap-2 text-[10px] text-muted-foreground tabular-nums">
        <div aria-hidden className="flex w-6 flex-col justify-between pb-5">
          {['6%', '3%', '0%', '−3%', '−6%'].map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative flex-1">
            <svg
              role="img"
              aria-label="Traffic change over four weeks: it falls to −4.4 % in week 2 and holds near 5 % in week 4. The dashed line is the period before."
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {[0, 25, 50, 75, 100].map((y) => (
                <path
                  key={y}
                  d={`M0 ${y}H100`}
                  vectorEffect="non-scaling-stroke"
                  className="fill-none stroke-foreground/6"
                />
              ))}
              <path
                d={toPath(TRAFFIC.now)}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                className="fill-none stroke-muted-foreground/70 [stroke-width:1.5]"
              />
              <path
                d={toPath(TRAFFIC.before)}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeDasharray="3 3"
                className="fill-none stroke-foreground/80 [stroke-width:1.5]"
              />
            </svg>
          </div>
          <div aria-hidden className="flex justify-around pt-2">
            {[1, 2, 3, 4].map((week) => (
              <span key={week}>Week {week}</span>
            ))}
          </div>
        </div>
      </div>
    </DashboardCard>
  )
}

export function LiveCard() {
  const most = Math.max(...LIVE_MINUTES)

  return (
    <DashboardCard title="Visitors right now" row={4} item={1}>
      <div className="mt-2 flex items-baseline justify-between">
        <p className="text-[11px] text-muted-foreground">
          <span className="text-lg font-medium tracking-tight text-foreground tabular-nums">
            26
          </span>{' '}
          per minute
        </p>
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span aria-hidden className="size-1.5 rounded-full bg-emerald-500" />
          Live
        </span>
      </div>
      <div
        role="img"
        aria-label={`Visitors in each of the last ${LIVE_MINUTES.length} minutes, ${most} at most`}
        className="mt-3 flex min-h-24 flex-1 items-end gap-[2px]"
      >
        {LIVE_MINUTES.map((visitors, minute) => (
          <span
            key={minute}
            className={cn(
              'flex-1',
              visitors ? 'bg-muted-foreground/45' : 'h-px bg-red-400',
              visitors > most * 0.8 && 'bg-muted-foreground/80',
            )}
            style={visitors ? { height: `${(visitors / most) * 100}%` } : undefined}
          />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
        {COUNTRIES.map((country) => (
          <li key={country.code} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="rounded-[3px] bg-muted px-1 py-px text-[9px] font-medium text-muted-foreground"
            >
              {country.code}
            </span>
            <span className="truncate">{country.label}</span>
            <span className="ml-auto tabular-nums">{country.visitors}</span>
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}

export function PagesCard() {
  return (
    <DashboardCard title="Pages" row={5}>
      <table className="mt-3 w-full text-[11px] tabular-nums">
        <thead className="text-muted-foreground">
          <tr className="[&>th]:pb-2 [&>th]:text-right [&>th]:font-normal [&>th:first-child]:text-left">
            <th scope="col">Path</th>
            <th scope="col">Views</th>
            <th scope="col">Time</th>
            <th scope="col">Bounce</th>
          </tr>
        </thead>
        <tbody>
          {PAGE_ROWS.map((page) => (
            <tr
              key={page.path}
              className="border-t border-border [&>td]:py-2 [&>td]:text-right [&>th]:py-2 [&>th]:text-left [&>th]:font-medium"
            >
              <th scope="row">{page.path}</th>
              <td>{page.views}</td>
              <td className="text-muted-foreground">{page.time}</td>
              <td>{page.bounce}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardCard>
  )
}

export function SourcesCard() {
  const most = Math.max(...SOURCES.map((source) => source.visits))

  return (
    <DashboardCard title="Sources" row={5} item={1}>
      <ul className="mt-3 flex flex-1 flex-col justify-around gap-1.5 text-[11px]">
        {SOURCES.map((source) => (
          <li key={source.label} className="flex items-center gap-3">
            <span className="relative h-7 flex-1">
              <span
                className="absolute inset-y-0 left-0 rounded-md bg-muted-foreground/30"
                style={{ width: `${(source.visits / most) * 100}%` }}
              />
              <span className="absolute inset-y-0 left-2.5 flex items-center whitespace-nowrap">
                {source.label}
              </span>
            </span>
            <span className="tabular-nums">{source.visits.toFixed(1)}k</span>
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}
