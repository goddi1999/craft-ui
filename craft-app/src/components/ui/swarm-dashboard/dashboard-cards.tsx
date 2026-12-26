import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useCountUp } from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import type {
  DashboardEvent,
  DashboardMetric,
  DashboardProject,
  DashboardTrend,
} from './swarm-dashboard.types'
import { formatChange, formatWhole, linePoints } from './swarm-dashboard.utils'

/** Numbers and bars move this long when the period changes, in seconds. */
const CHANGE_SECONDS = 0.28
const LINE = { width: 80, height: 28 }

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  const { label, value, format = formatWhole, change, history } = metric
  const shown = useCountUp(value, CHANGE_SECONDS)

  return (
    <Card layout="flush" data-swarm="box" data-swarm-copies="metric" className="min-w-0 p-4">
      <p data-swarm="text" className="w-fit text-sm text-muted-foreground">
        {label}
      </p>
      <p
        data-swarm="text"
        className="mt-1 w-fit text-2xl font-semibold tracking-tight tabular-nums"
      >
        {format(shown)}
      </p>
      <div className="mt-3 flex items-end justify-between gap-2">
        <span
          data-swarm="text"
          className={cn(
            'text-xs font-medium tabular-nums',
            change < 0
              ? 'text-red-600 dark:text-red-400'
              : 'text-emerald-700 dark:text-emerald-400',
          )}
        >
          {formatChange(change)}
        </span>
        <span data-swarm="media" aria-hidden className="block w-20 min-w-0">
          <svg viewBox={`-2 -2 ${LINE.width + 4} ${LINE.height + 4}`} className="block h-7 w-full">
            <polyline
              points={linePoints(history, LINE.width, LINE.height)}
              fill="none"
              stroke="var(--accent-fill)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </Card>
  )
}

export function TrendCard({ trend, className }: { trend: DashboardTrend; className?: string }) {
  const { title, unit, bars } = trend
  const [active, setActive] = useState<number | null>(null)
  const total = useCountUp(
    bars.reduce((sum, { value }) => sum + value, 0),
    CHANGE_SECONDS,
  )
  const most = Math.max(...bars.map(({ value }) => value), 1)
  const pointed = active === null ? undefined : bars[active]
  const spoken = bars.map(({ label, value }) => `${label}: ${formatWhole(value)}`).join(', ')

  return (
    <Card layout="flush" data-swarm="box" className={cn('flex min-w-0 flex-col p-4', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 data-swarm="text" className="font-semibold">
          {title}
        </h3>
        <p data-swarm="text" className="text-sm text-muted-foreground tabular-nums">
          {pointed
            ? `${pointed.label}: ${formatWhole(pointed.value)} ${unit}`
            : `${formatWhole(total)} ${unit}`}
        </p>
      </div>
      <hr data-swarm="line" className="my-3 border-border" />
      <div data-swarm="media" className="flex flex-1 flex-col">
        <div
          role="img"
          aria-label={`${title}. ${spoken}`}
          onPointerLeave={() => setActive(null)}
          className="flex min-h-40 flex-1"
        >
          {bars.map(({ value }, index) => (
            // The whole column answers the pointer, so there is no gap to fall into.
            <div
              key={index}
              onPointerEnter={() => setActive(index)}
              className="min-w-0 flex-1 overflow-hidden px-[3px]"
            >
              <div
                className="h-full rounded-t-md bg-(--accent-fill) transition-[translate,opacity] duration-280 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                style={{
                  translate: `0 ${(1 - value / most) * 100}%`,
                  opacity: active === null || active === index ? 1 : 0.35,
                }}
              />
            </div>
          ))}
        </div>
        <div aria-hidden className="mt-2 flex text-[11px] text-muted-foreground">
          {bars.map(({ label }, index) => (
            // Every second label, so that they never touch on a phone.
            <span key={index} className="min-w-0 flex-1 text-center whitespace-nowrap">
              {index % 2 === 0 ? label : null}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}

type EventsCardProps = { title: string; events: readonly DashboardEvent[]; className?: string }

export function EventsCard({ title, events, className }: EventsCardProps) {
  return (
    <Card layout="flush" data-swarm="box" className={cn('min-w-0 p-4', className)}>
      <h3 data-swarm="text" className="w-fit font-semibold">
        {title}
      </h3>
      <hr data-swarm="line" className="my-3 border-border" />
      <ul className="flex flex-col gap-3.5">
        {events.map(({ id, person, text, time }) => (
          <li key={id} data-swarm="group" data-swarm-copies="event" className="flex gap-3">
            <span
              data-swarm="media"
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold"
            >
              {person[0]}
            </span>
            <span className="min-w-0 text-sm leading-snug">
              <span data-swarm="text" className="block w-fit max-w-full truncate">
                <span className="font-medium">{person}</span> {text}
              </span>
              <span data-swarm="text" className="block w-fit text-xs text-muted-foreground">
                {time}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function ProjectCard({ project }: { project: DashboardProject }) {
  const { tag, title, text } = project
  return (
    <Card layout="flush" data-swarm="box" data-swarm-copies="project" className="min-w-0 p-4">
      <Badge data-swarm="box" variant="secondary">
        <span data-swarm="text">{tag}</span>
      </Badge>
      <h3 data-swarm="text" className="mt-2.5 w-fit font-semibold">
        {title}
      </h3>
      <p data-swarm="text" className="mt-1 text-sm text-muted-foreground">
        {text}
      </p>
    </Card>
  )
}
