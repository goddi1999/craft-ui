import { motion, useReducedMotion } from 'motion/react'
import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'

import {
  ChartCard,
  ChartCardHeader,
  ChartCardTiles,
  chartColor,
  describeDelta,
} from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  BAR_MAX_WIDTH,
  BAR_SHARE,
  DEFAULT_LINE_COLOR,
  DIMMED_OPACITY,
  EASE_OUT,
  MARGIN,
  MIN_LABEL_SPACING,
} from './combo-chart-card.constants'
import type { ComboChartCardProps } from './combo-chart-card.types'
import { linearPath, monotonePath, niceScale } from './combo-chart-card.utils'
import { useElementWidth } from './use-element-width'

const formatNumber = (value: number) => Math.round(value).toLocaleString()

const STEP_KEYS: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index, last) => Math.min(last, index + 1),
  ArrowLeft: (index) => Math.max(0, index - 1),
  Home: () => 0,
  End: (_, last) => last,
}

/**
 * Volume and rate on one canvas: rounded bars on the left axis, a line on its own right
 * axis. Hover or arrow through the categories to read one; the headline follows.
 */
export function ComboChartCard({
  title,
  data,
  barLabel,
  lineLabel,
  formatBar = formatNumber,
  formatLine = formatNumber,
  accent = 'blue',
  lineColor: lineColorKey,
  curve = 'smooth',
  height = 200,
  showTiles = true,
  previousTotal,
  action,
  className,
  ...props
}: ComboChartCardProps) {
  const reduced = useReducedMotion()
  const clipId = useId()
  const [plotRef, width] = useElementWidth<HTMLDivElement>()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState<number | null>(null)

  const lineColor = lineColorKey ? chartColor(lineColorKey) : DEFAULT_LINE_COLOR
  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right)
  const band = data.length ? plotWidth / data.length : 0
  const barWidth = Math.min(BAR_MAX_WIDTH, band * BAR_SHARE)
  const radius = Math.min(6, barWidth / 2)
  const barScale = niceScale(Math.max(0, ...data.map((datum) => datum.bar)))
  const lineScale = niceScale(Math.max(0, ...data.map((datum) => datum.line)))
  const toBarY = (value: number) => height - (value / barScale.max) * height
  const toLineY = (value: number) => height - (value / lineScale.max) * height
  const points = data.map((datum, index) => ({
    x: band * index + band / 2,
    y: toLineY(datum.line),
  }))
  const linePath = curve === 'smooth' ? monotonePath(points) : linearPath(points)
  const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_SPACING / Math.max(band, 1)))
  const lineKey = data.map((datum) => datum.line).join(',')

  const total = data.reduce((sum, datum) => sum + datum.bar, 0)
  const average = data.length ? data.reduce((sum, datum) => sum + datum.line, 0) / data.length : 0
  const peak = data.reduce((best, datum) => (datum.bar > best.bar ? datum : best), data[0])
  const current = active === null ? null : data[active]
  const previous = active === null || active === 0 ? null : data[active - 1]
  const focusIndex = active ?? 0

  const header = current
    ? {
        label: `${current.label} · ${barLabel}`,
        value: current.bar,
        delta: previous ? describeDelta(current.bar, previous.bar) : undefined,
        caption: `${lineLabel} ${formatLine(current.line)}`,
      }
    : {
        label: title,
        value: total,
        delta: previousTotal === undefined ? undefined : describeDelta(total, previousTotal),
        caption: previousTotal === undefined ? undefined : 'vs previous period',
      }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = STEP_KEYS[event.key]
    if (!step) return
    event.preventDefault()
    buttons.current[step(index, data.length - 1)]?.focus()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
  }

  return (
    <ChartCard data-slot="combo-chart-card" accent={accent} className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={formatBar}
        delta={header.delta}
        caption={header.caption}
        action={action}
        valueKey={active ?? 'all'}
      />

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-[3px] bg-(--chart-card-accent)" />
          {barLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-0.5 w-3.5 rounded-full"
            style={{ backgroundColor: lineColor }}
          />
          {lineLabel}
        </span>
      </div>

      <div
        ref={plotRef}
        className="relative"
        style={{ height: height + MARGIN.top + MARGIN.bottom }}
      >
        {plotWidth > 0 ? (
          <svg
            aria-hidden
            width={width}
            height={height + MARGIN.top + MARGIN.bottom}
            className="block overflow-visible"
          >
            <defs>
              <clipPath id={clipId}>
                <rect width={plotWidth} height={height} />
              </clipPath>
            </defs>
            <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
              {barScale.ticks.map((tick, index) => {
                const y = toBarY(tick)
                return (
                  <g key={tick}>
                    <line x1={0} x2={plotWidth} y1={y} y2={y} stroke="var(--chart-card-track)" />
                    <text
                      x={-8}
                      y={y}
                      textAnchor="end"
                      dominantBaseline="middle"
                      className="fill-muted-foreground text-[10px] tabular-nums"
                    >
                      {formatBar(tick)}
                    </text>
                    <text
                      x={plotWidth + 8}
                      y={y}
                      dominantBaseline="middle"
                      className="fill-muted-foreground text-[10px] tabular-nums"
                    >
                      {formatLine(lineScale.ticks[index])}
                    </text>
                  </g>
                )
              })}

              <g clipPath={`url(#${clipId})`}>
                {data.map((datum, index) => (
                  <motion.rect
                    key={datum.label}
                    x={band * index + (band - barWidth) / 2}
                    width={barWidth}
                    height={height + radius}
                    rx={radius}
                    ry={radius}
                    initial={reduced ? false : { y: height }}
                    animate={{
                      y: toBarY(datum.bar),
                      opacity: active === null || active === index ? 1 : DIMMED_OPACITY,
                    }}
                    transition={{
                      y: reduced
                        ? { duration: 0 }
                        : { duration: 0.7, ease: EASE_OUT, delay: index * 0.03 },
                      opacity: { duration: 0.18 },
                    }}
                    className="transition-[fill] duration-200"
                    style={{
                      fill:
                        active === index
                          ? 'var(--chart-card-accent)'
                          : 'color-mix(in oklab, var(--chart-card-accent) 78%, var(--chart-card-track))',
                    }}
                  />
                ))}
              </g>

              <motion.path
                key={lineKey}
                d={linePath}
                fill="none"
                stroke={lineColor}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.25 }}
              />

              {active !== null ? (
                <g transform={`translate(${points[active].x},${points[active].y})`}>
                  <motion.g
                    key={active}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    {reduced ? null : (
                      <motion.circle
                        r={4}
                        fill={lineColor}
                        initial={{ scale: 1, opacity: 0.45 }}
                        animate={{ scale: 2.8, opacity: 0 }}
                        transition={{ duration: 1.4, ease: 'easeOut', repeat: Infinity }}
                      />
                    )}
                    <circle
                      r={4}
                      fill={lineColor}
                      strokeWidth={2}
                      className="stroke-muted dark:stroke-card"
                    />
                  </motion.g>
                </g>
              ) : null}

              {data.map((datum, index) =>
                index % labelEvery === 0 || index === active ? (
                  <text
                    key={datum.label}
                    x={band * index + band / 2}
                    y={height + 16}
                    textAnchor="middle"
                    className={cn(
                      'text-[10px] transition-colors duration-150',
                      index === active ? 'fill-foreground font-medium' : 'fill-muted-foreground',
                    )}
                  >
                    {datum.label}
                  </text>
                ) : null,
              )}
            </g>
          </svg>
        ) : null}

        <div
          role="group"
          aria-label={`${barLabel} and ${lineLabel} by category`}
          className="absolute flex"
          style={{ left: MARGIN.left, right: MARGIN.right, top: 0, bottom: 0 }}
          onMouseLeave={() => setActive(null)}
          onBlur={handleBlur}
        >
          {data.map((datum, index) => (
            <button
              key={datum.label}
              ref={(node) => {
                buttons.current[index] = node
              }}
              type="button"
              tabIndex={index === focusIndex ? 0 : -1}
              aria-label={`${datum.label}: ${barLabel} ${formatBar(datum.bar)}, ${lineLabel} ${formatLine(datum.line)}`}
              className="h-full min-w-0 flex-1 rounded-md outline-none focus-visible:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring/50"
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            />
          ))}
        </div>
      </div>

      {showTiles && peak ? (
        <ChartCardTiles
          tiles={[
            { label: `Total ${barLabel.toLowerCase()}`, value: formatBar(total), color: accent },
            {
              label: `Avg ${lineLabel.toLowerCase()}`,
              value: formatLine(average),
              color: lineColorKey,
            },
            { label: 'Peak', value: peak.label, hint: formatBar(peak.bar) },
          ]}
        />
      ) : null}
    </ChartCard>
  )
}
