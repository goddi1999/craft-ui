import { useId, useState, type KeyboardEvent } from 'react'

import {
  ChartCard,
  ChartCardHeader,
  ChartCardPeriod,
  CHART_SERIES,
  ChartCardTiles,
  chartColor,
  describeDelta,
} from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  RadialCentre,
  RadialGaugeTicks,
  RadialGrid,
  RadialTrack,
  RadialValueArc,
} from './radial-chart-card-parts'
import {
  CENTER,
  DEFAULT_FORMAT,
  STAGGER_MS,
  VIEW,
  VIEW_HEIGHT,
} from './radial-chart-card.constants'
import type { RadialChartCardProps } from './radial-chart-card.types'
import { arcPath, isGauge, itemMax, layoutArcs, nextItem } from './radial-chart-card.utils'

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

/** Radial bars in a dashboard card. Hover, focus or arrow through the rings to read each one. */
export function RadialChartCard<P extends string = string>({
  label,
  items,
  previous,
  variant = 'plain',
  tiles = false,
  format = DEFAULT_FORMAT,
  caption,
  periods,
  period,
  onPeriodChange,
  accent = 'lime',
  className,
  ...props
}: RadialChartCardProps<P>) {
  const statusId = useId()
  const [active, setActive] = useState<number | null>(null)

  const count = items.length
  const activeItem = active !== null && active < count ? active : null
  const gauge = isGauge(variant)
  const half = variant === 'half-stacked'
  const focus = activeItem ?? 0
  const arcs = layoutArcs(variant, items, focus)
  // the first item takes the accent, the rest the series palette without it
  const others = CHART_SERIES.filter((key) => key !== accent)
  const colorKeys = items.map(
    (item, index) => item.color ?? (index === 0 ? accent : others[(index - 1) % others.length]),
  )
  const colors = colorKeys.map(chartColor)
  const total = sum(items.map((item) => item.value))
  const shareOf = (index: number) =>
    half
      ? (items[index].value / total) * 100
      : (items[index].value / itemMax(items[index], items)) * 100

  // At rest gauges headline their first item; the rest headline the total.
  const restValue = gauge ? items[0].value : total
  const restPrevious = previous ? (gauge ? previous[0] : sum(previous)) : undefined
  const headValue = activeItem === null ? restValue : items[activeItem].value
  const delta =
    activeItem === null
      ? restPrevious !== undefined
        ? describeDelta(restValue, restPrevious)
        : undefined
      : previous
        ? describeDelta(items[activeItem].value, previous[activeItem])
        : undefined
  const activeCaption =
    activeItem === null
      ? caption
      : half
        ? `${Math.round(shareOf(activeItem))}% of ${format(total)}`
        : `${Math.round(shareOf(activeItem))}% of ${format(itemMax(items[activeItem], items))}`

  const height = VIEW_HEIGHT[variant]
  const ringArcs = !gauge && !half
  const innermost = arcs[arcs.length - 1]
  const summary = items.map((item) => `${item.label} ${format(item.value)}`).join(', ')

  const periodSelect =
    periods && period !== undefined && onPeriodChange ? (
      <ChartCardPeriod periods={periods} value={period} onValueChange={onPeriodChange} />
    ) : null

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setActive(null)
      return
    }
    const next = nextItem(event.key, activeItem, count)
    if (next === null) return
    event.preventDefault()
    setActive(next)
  }

  return (
    <ChartCard data-slot="radial-chart-card" accent={accent} className={className} {...props}>
      <ChartCardHeader
        label={activeItem === null ? label : items[activeItem].label}
        value={headValue}
        format={format}
        delta={delta}
        caption={activeCaption}
        valueKey={activeItem ?? 'rest'}
        action={periodSelect}
      />

      <div className="@container" onPointerLeave={() => setActive(null)}>
        <div
          className={cn(
            'flex flex-col items-center gap-x-6 gap-y-4',
            !half && !tiles && '@sm:flex-row @sm:items-center',
          )}
        >
          <div
            tabIndex={0}
            aria-label={`${typeof label === 'string' ? label : 'Radial chart'}. Use the arrow keys to read each item.`}
            aria-describedby={statusId}
            onKeyDown={handleKeyDown}
            onBlur={() => setActive(null)}
            className={cn(
              'w-full shrink-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring',
              half ? 'max-w-[18rem]' : 'max-w-[13.5rem]',
            )}
          >
            <svg
              viewBox={`0 0 ${VIEW} ${height}`}
              role="img"
              aria-label={summary}
              className="block h-auto w-full overflow-visible select-none"
            >
              {variant === 'grid' && innermost ? (
                <RadialGrid
                  from={innermost.radius - innermost.stroke / 2}
                  to={arcs[0].radius + arcs[0].stroke / 2}
                />
              ) : null}
              {/* Half-stacked segments fill their own span, so only rings and gauges get a track. */}
              {half
                ? null
                : arcs.map((arc) => <RadialTrack key={`track-${arc.index}`} arc={arc} />)}
              {variant === 'gauge-thin' ? <RadialGaugeTicks arc={arcs[0]} /> : null}
              {arcs.map((arc, order) => (
                <RadialValueArc
                  key={
                    half
                      ? `${arc.index}-${Math.round(arc.start)}-${Math.round(arc.sweep)}`
                      : gauge
                        ? variant
                        : `${variant}-${arc.index}`
                  }
                  arc={arc}
                  color={colors[arc.index]}
                  delay={order * STAGGER_MS}
                  active={activeItem === arc.index}
                  dimmed={!gauge && activeItem !== null && activeItem !== arc.index}
                />
              ))}

              {variant === 'labelled' ? (
                <g aria-hidden textAnchor="end">
                  {arcs.map((arc) => (
                    <text
                      key={arc.index}
                      x={CENTER - 8}
                      y={CENTER - arc.radius}
                      dy="0.35em"
                      fontSize={Math.min(11, Math.max(9, arc.stroke * 0.75))}
                      fontWeight={activeItem === arc.index ? 600 : 450}
                      className={cn(
                        'transition-[fill] duration-200',
                        activeItem === arc.index ? 'fill-foreground' : 'fill-muted-foreground',
                      )}
                    >
                      {items[arc.index].label}
                    </text>
                  ))}
                </g>
              ) : null}

              {gauge ? (
                <RadialCentre
                  value={shareOf(focus)}
                  suffix="%"
                  caption={items[focus].label}
                  size={variant === 'gauge' ? 40 : 34}
                  y={CENTER + 10}
                />
              ) : null}
              {half ? (
                activeItem === null ? (
                  <RadialCentre
                    value={total}
                    format={format}
                    caption="total"
                    size={28}
                    y={CENTER - 18}
                  />
                ) : (
                  <RadialCentre
                    value={shareOf(activeItem)}
                    suffix="%"
                    caption="of total"
                    size={28}
                    y={CENTER - 18}
                  />
                )
              ) : null}

              {/* Pointer targets: a band over each whole ring, or over each segment. */}
              <g aria-hidden fill="none" stroke="transparent">
                {arcs.map((arc) => (
                  <path
                    key={`hit-${arc.index}`}
                    d={arcPath(arc.radius, arc.start, arc.sweep)}
                    strokeWidth={ringArcs ? arc.stroke + 8 : arc.stroke + 12}
                    pointerEvents="stroke"
                    onPointerEnter={() => setActive(arc.index)}
                  />
                ))}
              </g>
            </svg>
          </div>

          {tiles || (gauge && count === 1) ? null : (
            <ul
              className={cn(
                'grid w-full min-w-0 gap-0.5 text-sm',
                half ? 'grid-cols-2 gap-x-4' : '@sm:flex-1',
              )}
            >
              {items.map((item, index) => {
                const isActive =
                  activeItem === index || (gauge && activeItem === null && index === 0)
                return (
                  <li
                    key={item.label}
                    onPointerEnter={() => setActive(index)}
                    className={cn(
                      'flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 transition-[opacity,background-color] duration-200',
                      activeItem !== null && activeItem !== index && 'opacity-45',
                      isActive && 'bg-foreground/5',
                    )}
                  >
                    <span
                      aria-hidden
                      className="size-2.5 shrink-0 rounded-[3px]"
                      style={{ background: colors[index] }}
                    />
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {item.label}
                    </span>
                    <span className="font-medium tabular-nums">{format(item.value)}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <p id={statusId} aria-live="polite" className="sr-only">
          {activeItem === null
            ? ''
            : `${items[activeItem].label}: ${format(items[activeItem].value)}, ${Math.round(shareOf(activeItem))}%`}
        </p>
      </div>

      {tiles ? (
        <ChartCardTiles
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(6.5rem, 1fr))' }}
          tiles={items.map((item, index) => ({
            label: item.label,
            value: format(item.value),
            color: colorKeys[index],
            hint: previous
              ? `${describeDelta(item.value, previous[index]).label} vs last`
              : `${Math.round(shareOf(index))}%`,
          }))}
        />
      ) : null}
    </ChartCard>
  )
}
