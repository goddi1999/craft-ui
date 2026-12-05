import { useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent } from 'react'

import {
  ChartCard,
  ChartCardHeader,
  ChartCardTiles,
  accentMix,
  describeDelta,
} from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  CELL_SHAPE,
  LEGEND_STEPS,
  MIN_INTENSITY,
  STAGGER_MS,
  TARGET_COLUMN_LABELS,
} from './heatmap-chart-card.constants'
import type { HeatmapChartCardProps } from './heatmap-chart-card.types'
import { indexOfMax, sum, toCells } from './heatmap-chart-card.utils'

type Position = { row: number; column: number }

const formatNumber = (value: number) => Math.round(value).toLocaleString()

const STEP_KEYS: Record<string, (at: Position, rows: number, columns: number) => Position> = {
  ArrowRight: (at, _, columns) => ({ ...at, column: Math.min(columns - 1, at.column + 1) }),
  ArrowLeft: (at) => ({ ...at, column: Math.max(0, at.column - 1) }),
  ArrowDown: (at, rows) => ({ ...at, row: Math.min(rows - 1, at.row + 1) }),
  ArrowUp: (at) => ({ ...at, row: Math.max(0, at.row - 1) }),
  Home: (at) => ({ ...at, column: 0 }),
  End: (at, _, columns) => ({ ...at, column: columns - 1 }),
}

/**
 * A matrix heatmap, weekday × hour by default. Each cell mixes the accent into the track
 * by its share of the peak, so the ramp follows the theme. Hover or arrow through cells.
 */
export function HeatmapChartCard({
  title,
  rows,
  columns,
  values,
  formatValue = formatNumber,
  rowNoun = 'day',
  columnNoun = 'hour',
  columnLabelEvery = Math.max(1, Math.ceil(columns.length / TARGET_COLUMN_LABELS)),
  cellShape = 'rounded',
  showTiles = true,
  previousTotal,
  action,
  className,
  ...props
}: HeatmapChartCardProps) {
  const cellRefs = useRef(new Map<string, HTMLDivElement>())
  const [active, setActive] = useState<Position | null>(null)

  const cells = toCells(values)
  const flat = cells.map((cell) => cell.value)
  const max = Math.max(0, ...flat)
  const total = sum(flat)
  const average = flat.length ? total / flat.length : 0
  const peak = cells[indexOfMax(flat)]
  const rowTotals = values.map(sum)
  const columnTotals = columns.map((_, column) => sum(values.map((row) => row[column] ?? 0)))
  const busiestRow = indexOfMax(rowTotals)
  const busiestColumn = indexOfMax(columnTotals)
  const focus = active ?? { row: 0, column: 0 }
  const activeValue = active ? values[active.row][active.column] : null

  const header =
    active && activeValue !== null
      ? {
          label: `${rows[active.row]} · ${columns[active.column]}`,
          value: activeValue,
          delta: describeDelta(activeValue, average),
          caption: `vs average ${columnNoun}`,
        }
      : {
          label: title,
          value: total,
          delta: previousTotal === undefined ? undefined : describeDelta(total, previousTotal),
          caption: previousTotal === undefined ? undefined : 'vs previous period',
        }

  const intensity = (value: number) =>
    value > 0 && max > 0 ? MIN_INTENSITY + (1 - MIN_INTENSITY) * (value / max) : 0

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, at: Position) => {
    const step = STEP_KEYS[event.key]
    if (!step) return
    event.preventDefault()
    const next = step(at, rows.length, columns.length)
    cellRefs.current.get(`${next.row}:${next.column}`)?.focus()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
  }

  return (
    <ChartCard data-slot="heatmap-chart-card" className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={formatValue}
        delta={header.delta}
        caption={header.caption}
        action={action}
        valueKey={active ? `${active.row}:${active.column}` : 'all'}
      />

      <div
        role="grid"
        aria-label={`${title} by ${rowNoun} and ${columnNoun}`}
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `auto repeat(${columns.length}, minmax(0, 1fr))` }}
        onMouseLeave={() => setActive(null)}
        onBlur={handleBlur}
      >
        {rows.map((rowLabel, row) => (
          <div key={rowLabel} role="row" className="contents">
            <div
              role="rowheader"
              className={cn(
                'flex items-center pr-2 text-[10px] whitespace-nowrap transition-colors duration-150',
                active?.row === row ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
            >
              {rowLabel}
            </div>
            {columns.map((columnLabel, column) => {
              const value = values[row][column]
              const isActive = active?.row === row && active.column === column
              return (
                <div
                  key={columnLabel}
                  ref={(node) => {
                    if (node) cellRefs.current.set(`${row}:${column}`, node)
                    else cellRefs.current.delete(`${row}:${column}`)
                  }}
                  role="gridcell"
                  tabIndex={focus.row === row && focus.column === column ? 0 : -1}
                  aria-label={`${rowLabel} ${columnLabel}: ${formatValue(value)}`}
                  aria-selected={isActive}
                  className={cn(
                    'aspect-square min-w-0 fill-mode-both outline-none animate-in fade-in-0 zoom-in-90 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none',
                    CELL_SHAPE[cellShape],
                    isActive &&
                      'relative z-10 ring-2 ring-foreground ring-offset-1 ring-offset-muted dark:ring-offset-card',
                  )}
                  style={
                    {
                      backgroundColor: accentMix(intensity(value)),
                      '--tw-animation-delay': `${(row + column) * STAGGER_MS}ms`,
                    } as CSSProperties
                  }
                  onMouseEnter={() => setActive({ row, column })}
                  onFocus={() => setActive({ row, column })}
                  onKeyDown={(event) => handleKeyDown(event, { row, column })}
                />
              )
            })}
          </div>
        ))}

        <div role="row" className="contents">
          <div aria-hidden />
          {columns.map((columnLabel, column) => (
            <div
              key={columnLabel}
              role="columnheader"
              aria-label={columnLabel}
              className={cn(
                'pt-1 text-[10px] whitespace-nowrap transition-colors duration-150',
                active?.column === column ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
            >
              {column % columnLabelEvery === 0 || active?.column === column ? columnLabel : null}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
        <span>Less</span>
        {LEGEND_STEPS.map((step) => (
          <span
            key={step}
            aria-hidden
            className={cn('size-2.5', CELL_SHAPE[cellShape])}
            style={{
              backgroundColor: accentMix(step && MIN_INTENSITY + (1 - MIN_INTENSITY) * step),
            }}
          />
        ))}
        <span>More</span>
      </div>

      {showTiles && peak ? (
        <ChartCardTiles
          tiles={[
            {
              label: 'Peak',
              value: formatValue(peak.value),
              hint: `${rows[peak.row]} · ${columns[peak.column]}`,
            },
            {
              label: `Busiest ${rowNoun}`,
              value: rows[busiestRow],
              hint: formatValue(rowTotals[busiestRow]),
            },
            {
              label: `Busiest ${columnNoun}`,
              value: columns[busiestColumn],
              hint: formatValue(columnTotals[busiestColumn]),
            },
          ]}
        />
      ) : null}
    </ChartCard>
  )
}
