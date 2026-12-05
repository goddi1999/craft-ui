import { CalendarDays, ChevronDown } from 'lucide-react'
import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import type {
  ChartCardHeaderProps,
  ChartCardPeriodProps,
  ChartCardProps,
  ChartCardTilesProps,
  ChartCardTone,
} from './chart-card.types'
import { chartColor } from './chart-card.utils'
import { useCountUp } from './use-count-up'

const TONE: Record<ChartCardTone, string> = {
  up: 'bg-[#d9f99d] text-[#365314] dark:bg-lime-400/15 dark:text-lime-300',
  down: 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300',
  neutral: 'bg-foreground/8 text-muted-foreground',
}

/**
 * The dashboard card shell every chart card sits in: a soft grey surface with white inner
 * tiles. Sets `--chart-card-accent` and `--chart-card-track` for the chart inside.
 */
export function ChartCard({ accent = 'blue', className, style, ...props }: ChartCardProps) {
  return (
    <section
      data-slot="chart-card"
      className={cn(
        'flex w-full min-w-0 flex-col gap-5 rounded-2xl bg-muted p-5 text-foreground dark:bg-card dark:ring-1 dark:ring-border',
        className,
      )}
      style={
        {
          '--chart-card-accent': chartColor(accent),
          '--chart-card-track': 'color-mix(in oklab, var(--foreground) 8%, var(--muted))',
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  )
}

/** Label, count-up figure with its delta chip, an optional caption, and an action on the right. */
export function ChartCardHeader({
  label,
  value,
  format = (next) => Math.round(next).toLocaleString(),
  delta,
  caption,
  action,
  valueKey,
  className,
  ...props
}: ChartCardHeaderProps) {
  const shown = useCountUp(value)

  return (
    <div
      data-slot="chart-card-header"
      className={cn('flex items-start justify-between gap-3', className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        <div className="flex items-center gap-2">
          <p
            key={valueKey}
            className="animate-in fade-in-0 text-3xl font-medium tracking-tight whitespace-nowrap tabular-nums duration-200"
          >
            {format(shown)}
          </p>
          {delta ? (
            <span
              className={cn('rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums', TONE[delta.tone])}
            >
              {delta.label}
            </span>
          ) : null}
        </div>
        {caption ? <p className="text-xs text-muted-foreground tabular-nums">{caption}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

/** The white period pill with a calendar icon, e.g. "Last 7 days". A native select underneath. */
export function ChartCardPeriod<T extends string>({
  periods,
  value,
  onValueChange,
  className,
}: ChartCardPeriodProps<T>) {
  return (
    <label
      className={cn(
        'relative inline-flex h-9 items-center gap-1.5 rounded-xl bg-background pr-8 pl-3 text-sm font-medium shadow-xs ring-1 ring-border/60 transition-colors hover:bg-background/80',
        className,
      )}
    >
      <span className="sr-only">Period</span>
      <CalendarDays aria-hidden className="size-4 text-muted-foreground" />
      <span aria-hidden>{value}</span>
      <ChevronDown aria-hidden className="absolute right-2.5 size-4 text-muted-foreground" />
      <select
        value={value}
        onChange={(event) => onValueChange(event.target.value as T)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {periods.map((period) => (
          <option key={period} value={period}>
            {period}
          </option>
        ))}
      </select>
    </label>
  )
}

/** White stat tiles under the chart, wrapping to as many rows as they need. */
export function ChartCardTiles({ tiles, className, ...props }: ChartCardTilesProps) {
  const columns = tiles.length % 3 === 0 || tiles.length > 4 ? 3 : tiles.length

  return (
    <div
      data-slot="chart-card-tiles"
      className={cn('-mx-1 -mb-1 grid gap-2', className)}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      {...props}
    >
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="flex min-w-0 flex-col gap-1 rounded-xl bg-background px-3.5 py-3 dark:bg-muted"
        >
          <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            {tile.color ? (
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ background: chartColor(tile.color) }}
              />
            ) : null}
            <span className="truncate">{tile.label}</span>
          </span>
          <span className="truncate text-base font-medium tabular-nums">{tile.value}</span>
          {tile.hint ? (
            <span className="truncate text-xs text-muted-foreground">{tile.hint}</span>
          ) : null}
        </div>
      ))}
    </div>
  )
}
