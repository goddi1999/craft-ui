import { motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'

import { ChartCard, ChartCardHeader, ChartCardTiles } from '@/components/ui/chart-card'

import {
  SCATTER_DIM,
  SCATTER_EASE,
  SCATTER_SIZE_RANGE,
  SCATTER_STAGGER_S,
  SCATTER_X_TICKS,
  SCATTER_Y_TICKS,
} from './scatter-chart-card.constants'
import type { ScatterChartCardProps } from './scatter-chart-card.types'
import { formatCompact, mean, niceTicks, seriesKey, toDots } from './scatter-chart-card.utils'

const defaultFormat = (value: number) => Math.round(value).toLocaleString()

const NEXT_KEYS: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index, last) => Math.min(last, index + 1),
  ArrowUp: (index, last) => Math.min(last, index + 1),
  ArrowLeft: (index) => Math.max(0, index - 1),
  ArrowDown: (index) => Math.max(0, index - 1),
  Home: () => 0,
  End: (_, last) => last,
}

/**
 * A correlation view: one dot per record placed by x and y, sized by an optional z, grouped
 * into coloured series. Hover or focus a dot (arrow keys walk them left to right) to read it in
 * the headline while the other series fade back.
 */
export function ScatterChartCard({
  series,
  title = 'Revenue per account',
  value,
  delta,
  action,
  axisLabels,
  sizeRange = SCATTER_SIZE_RANGE,
  showTiles = true,
  format = defaultFormat,
  className,
  ...props
}: ScatterChartCardProps) {
  const reduceMotion = useReducedMotion() === true
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([])

  const points = series.flatMap((group) => group.points)
  const xTicks = niceTicks(Math.max(0, ...points.map((point) => point.x)), SCATTER_X_TICKS)
  const yTicks = niceTicks(Math.max(0, ...points.map((point) => point.y)), SCATTER_Y_TICKS)
  const xTop = xTicks[xTicks.length - 1]
  const yTop = yTicks[yTicks.length - 1]
  const dots = toDots(series, xTop, yTop, sizeRange)
  const dataKey = dots.map((dot) => `${dot.point.x},${dot.point.y}`).join(';')

  const activeKey = hovered ?? focused
  const activeIndex = dots.findIndex((dot) => dot.key === activeKey)
  const activeDot = activeIndex === -1 ? undefined : dots[activeIndex]
  const header = activeDot
    ? {
        label: `${activeDot.point.label} · ${series[activeDot.seriesIndex].name}`,
        value: activeDot.point.y,
        delta: undefined,
      }
    : { label: title, value: value ?? mean(points.map((point) => point.y)), delta }
  const tabStop = activeIndex === -1 ? 0 : activeIndex

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = NEXT_KEYS[event.key]
    if (!move || focused === null) return
    event.preventDefault()
    dotRefs.current[move(tabStop, dots.length - 1)]?.focus()
  }

  return (
    <ChartCard data-slot="scatter-chart-card" className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={format}
        delta={header.delta}
        action={action}
        valueKey={activeKey ?? 'all'}
      />

      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <div
            aria-hidden
            className="relative w-8 shrink-0 text-right text-xs text-muted-foreground tabular-nums"
          >
            {yTicks.map((tick, index) => (
              <span
                key={tick}
                className="absolute right-0 translate-y-1/2"
                style={{ bottom: `${(index / (yTicks.length - 1)) * 100}%` }}
              >
                {formatCompact(tick)}
              </span>
            ))}
          </div>

          <div className="relative mr-3 h-48 flex-1">
            <div aria-hidden className="absolute inset-0">
              {yTicks.map((tick, index) => (
                <span
                  key={tick}
                  className="absolute inset-x-0 border-t border-dashed border-foreground/12"
                  style={{ bottom: `${(index / (yTicks.length - 1)) * 100}%` }}
                />
              ))}
              {xTicks.map((tick, index) => (
                <span
                  key={tick}
                  className="absolute inset-y-0 border-l border-dashed border-foreground/12"
                  style={{ left: `${(index / (xTicks.length - 1)) * 100}%` }}
                />
              ))}
            </div>

            <div
              key={dataKey}
              role="group"
              aria-label={`${title}${axisLabels ? `, ${axisLabels[1]} by ${axisLabels[0]}` : ''}`}
              className="absolute inset-0"
              onKeyDown={handleKeyDown}
              onMouseLeave={() => setHovered(null)}
            >
              {dots.map((dot, index) => {
                const group = series[dot.seriesIndex]
                const isActive = dot.key === activeKey
                const dimmed = activeDot !== undefined && activeDot.seriesIndex !== dot.seriesIndex

                return (
                  <motion.div
                    key={dot.key}
                    className="absolute"
                    style={{
                      left: `${dot.left * 100}%`,
                      bottom: `${dot.bottom * 100}%`,
                      width: dot.radius * 2,
                      height: dot.radius * 2,
                      x: '-50%',
                      y: '50%',
                      zIndex: isActive ? 1 : undefined,
                    }}
                    initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      duration: 0.4,
                      ease: SCATTER_EASE,
                      delay: index * SCATTER_STAGGER_S,
                    }}
                  >
                    <button
                      ref={(node) => {
                        dotRefs.current[index] = node
                      }}
                      type="button"
                      tabIndex={index === tabStop ? 0 : -1}
                      aria-label={`${dot.point.label}, ${group.name}: ${axisLabels?.[0] ?? 'x'} ${dot.point.x}, ${axisLabels?.[1] ?? 'y'} ${format(dot.point.y)}`}
                      onMouseEnter={() => setHovered(dot.key)}
                      onFocus={() => setFocused(dot.key)}
                      onBlur={() => setFocused(null)}
                      className="block size-full rounded-full outline-2 outline-offset-2 transition-[opacity,outline-color] duration-200"
                      style={{
                        background: dot.color,
                        opacity: dimmed ? SCATTER_DIM : 1,
                        outlineColor: isActive ? dot.color : 'transparent',
                      }}
                    />
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="relative mr-3 ml-10 h-4 text-xs text-muted-foreground tabular-nums"
        >
          {xTicks.map((tick, index) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2"
              style={{ left: `${(index / (xTicks.length - 1)) * 100}%` }}
            >
              {formatCompact(tick)}
            </span>
          ))}
        </div>

        {axisLabels ? (
          <div className="mt-1 flex justify-between gap-3 text-xs text-muted-foreground">
            <span>{axisLabels[1]}</span>
            <span>{axisLabels[0]}</span>
          </div>
        ) : null}
      </div>

      {showTiles ? (
        <ChartCardTiles
          tiles={series.map((group, index) => ({
            label: `${group.name} · avg`,
            value: format(mean(group.points.map((point) => point.y))),
            color: seriesKey(group, index),
          }))}
        />
      ) : null}
    </ChartCard>
  )
}
