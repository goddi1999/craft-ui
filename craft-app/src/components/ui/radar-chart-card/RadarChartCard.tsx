import { motion, useReducedMotion } from 'motion/react'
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

import { RadarActiveDot, RadarScore } from './radar-chart-card-parts'
import {
  CX,
  CY,
  DEFAULT_FORMAT,
  EASE_OUT,
  GRID_STROKE,
  HIT_RADIUS,
  LABEL_GAP,
  RADIUS,
  VIEW_H,
  VIEW_W,
} from './radar-chart-card.constants'
import type { RadarChartCardProps } from './radar-chart-card.types'
import {
  average,
  labelAnchor,
  nextAxis,
  polar,
  ringPoints,
  wedgePath,
} from './radar-chart-card.utils'
import { useTweenedValues } from './use-tweened-values'

/** A radar chart in a dashboard card. Hover, focus or arrow through the axes to read each one. */
export function RadarChartCard<P extends string = string>({
  label,
  axes,
  series,
  previous,
  max = 100,
  levels = 4,
  variant = 'filled',
  tiles = false,
  format = DEFAULT_FORMAT,
  caption,
  periods,
  period,
  onPeriodChange,
  accent = 'lime',
  value,
  axisCaption,
  action,
  className,
  aside,
  children,
  ...props
}: RadarChartCardProps<P>) {
  const reduced = useReducedMotion()
  const statusId = useId()
  const [active, setActive] = useState<number | null>(null)
  const shown = useTweenedValues(series.map((item) => item.values))

  const count = axes.length
  // A stale index can outlive a period with fewer axes.
  const activeAxis = active !== null && active < count ? active : null
  const primary = series[0]
  // the first series takes the accent, the rest the series palette without it
  const others = CHART_SERIES.filter((key) => key !== accent)
  const colors = series.map((item, index) =>
    chartColor(item.color ?? (index === 0 ? accent : others[(index - 1) % others.length])),
  )
  const toRadius = (value: number) => (Math.min(Math.max(value, 0), max) / max) * RADIUS

  const restValue = value ?? average(primary.values)
  const headValue = activeAxis === null ? restValue : primary.values[activeAxis]
  const delta = previous
    ? activeAxis === null
      ? describeDelta(average(primary.values), average(previous))
      : describeDelta(primary.values[activeAxis], previous[activeAxis])
    : undefined
  const score = (headValue / max) * 100

  const levelRadii = Array.from(
    { length: levels },
    (_, index) => (RADIUS * (levels - index)) / levels,
  )
  const isFilled = variant === 'filled' || variant === 'score'
  const summary = axes.map((axis, index) => `${axis} ${format(primary.values[index])}`).join(', ')

  const periodSelect =
    periods && period !== undefined && onPeriodChange ? (
      <ChartCardPeriod periods={periods} value={period} onValueChange={onPeriodChange} />
    ) : null

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setActive(null)
      return
    }
    const next = nextAxis(event.key, activeAxis, count)
    if (next === null) return
    event.preventDefault()
    setActive(next)
  }

  const chart = (
    <>
      <div
        tabIndex={0}
        aria-label={`${typeof label === 'string' ? label : 'Radar chart'}. Use the arrow keys to read each axis.`}
        aria-describedby={statusId}
        onKeyDown={handleKeyDown}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="-mx-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-label={`${primary.label}: ${summary}`}
          className="block h-auto w-full overflow-visible select-none"
        >
          {/* Grid: hairline rings and spokes in the foreground, quiet on the grey card. */}
          <g aria-hidden fill="none">
            {levelRadii.map((radius) => (
              <polygon
                key={radius}
                points={ringPoints(axes.map(() => radius))}
                stroke={GRID_STROKE}
              />
            ))}
            {axes.map((axis, index) => {
              const end = polar(index, count, RADIUS)
              return (
                <line
                  key={axis}
                  x1={CX}
                  y1={CY}
                  x2={end.x}
                  y2={end.y}
                  stroke={
                    index === activeAxis
                      ? 'color-mix(in oklab, var(--foreground) 40%, transparent)'
                      : GRID_STROKE
                  }
                  strokeWidth={index === activeAxis ? 1.5 : 1}
                  className="transition-[stroke] duration-200"
                />
              )
            })}
          </g>

          <motion.g
            aria-hidden
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            style={{ transformBox: 'view-box', originX: `${CX}px`, originY: `${CY}px` }}
          >
            {/* Later series first, so the primary one sits on top. */}
            {series
              .map((item, index) => ({ item, index }))
              .reverse()
              .map(({ item, index }) => {
                const radii = (shown[index] ?? item.values).map(toRadius)
                return (
                  <g key={item.id}>
                    <polygon
                      points={ringPoints(radii)}
                      fill={isFilled ? colors[index] : 'none'}
                      fillOpacity={isFilled ? (index === 0 ? 0.3 : 0.18) : 0}
                      stroke={colors[index]}
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeDasharray={variant === 'dotted' ? '3 4' : undefined}
                    />
                    {variant === 'dotted'
                      ? radii.map((radius, axis) => {
                          const point = polar(axis, count, radius)
                          return (
                            <circle
                              key={axes[axis]}
                              cx={point.x}
                              cy={point.y}
                              r={3.5}
                              fill={colors[index]}
                              strokeWidth={1.5}
                              className="stroke-muted dark:stroke-card"
                            />
                          )
                        })
                      : null}
                  </g>
                )
              })}
          </motion.g>

          {variant === 'score' ? (
            <RadarScore
              score={score}
              caption={activeAxis === null ? 'average score' : axes[activeAxis].toLowerCase()}
            />
          ) : null}

          {activeAxis !== null
            ? series.map((item, index) => {
                const point = polar(activeAxis, count, toRadius(item.values[activeAxis]))
                return (
                  <RadarActiveDot
                    key={`${item.id}-${activeAxis}`}
                    x={point.x}
                    y={point.y}
                    color={colors[index]}
                  />
                )
              })
            : null}

          <g aria-hidden fontSize={11}>
            {axes.map((axis, index) => {
              const point = polar(index, count, RADIUS + LABEL_GAP)
              const isActive = index === activeAxis
              return (
                <text
                  key={axis}
                  x={point.x}
                  y={point.y}
                  dy="0.35em"
                  textAnchor={labelAnchor(index, count)}
                  fontWeight={isActive ? 600 : 450}
                  className={cn(
                    'transition-[fill] duration-200',
                    isActive ? 'fill-foreground' : 'fill-muted-foreground',
                  )}
                >
                  {axis}
                </text>
              )
            })}
          </g>

          <g aria-hidden fill="transparent">
            {axes.map((axis, index) => (
              <path
                key={axis}
                d={wedgePath(index, count, HIT_RADIUS)}
                onPointerEnter={() => setActive(index)}
              />
            ))}
          </g>
        </svg>
        <p id={statusId} aria-live="polite" className="sr-only">
          {activeAxis === null
            ? ''
            : series
                .map(
                  (item) =>
                    `${axes[activeAxis]}, ${item.label}: ${format(item.values[activeAxis])}`,
                )
                .join('; ')}
        </p>
      </div>

      {series.length > 1 ? (
        <ul className="-mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {series.map((item, index) => (
            <li key={item.id} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 rounded-[3px]"
                style={{ background: colors[index] }}
              />
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )

  return (
    <ChartCard data-slot="radar-chart-card" accent={accent} className={className} {...props}>
      <ChartCardHeader
        label={activeAxis === null ? label : axes[activeAxis]}
        value={headValue}
        format={format}
        delta={delta}
        caption={
          activeAxis === null
            ? caption
            : axisCaption
              ? axisCaption(activeAxis)
              : `${primary.label} · of ${format(max)}`
        }
        valueKey={activeAxis ?? 'rest'}
        action={periodSelect ?? action}
      />

      {aside ? (
        <div className="@container">
          <div className="grid gap-5 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-8">
            {/* stays in sight while a long list beside it scrolls */}
            <div className="flex min-w-0 flex-col gap-5 self-start @min-[40rem]:sticky @min-[40rem]:top-6">
              {chart}
            </div>
            <div className="min-w-0">{aside}</div>
          </div>
        </div>
      ) : (
        chart
      )}

      {tiles ? (
        <ChartCardTiles
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(6.5rem, 1fr))' }}
          tiles={axes.map((axis, index) => ({
            label: axis,
            value: format(primary.values[index]),
            hint: previous
              ? describeDelta(primary.values[index], previous[index]).label
              : undefined,
          }))}
        />
      ) : null}
      {children}
    </ChartCard>
  )
}
