import { motion, useReducedMotion } from 'motion/react'
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { useElementSize } from '@/hooks'
import { cn } from '@/lib/utils'

import type { RatePoint } from './conversion.types'

const HEIGHT = 176
const INSET = { top: 12, right: 8, bottom: 24, left: 48 }
const GRID_LINES = 3
const DATE_LABELS = 3
const REVEAL = { duration: 0.5, ease: [0.77, 0, 0.175, 1] } as const

type RateChartProps = {
  points: readonly RatePoint[]
  /** The name of the range, which also starts the line anew. */
  range: string
}

const DAY = 86_400_000

/** As much of a date as tells the points of this span apart. */
function toDateText(date: Date, points: readonly RatePoint[]) {
  const span = points[points.length - 1].date.getTime() - points[0].date.getTime()
  if (span <= DAY) return date.toLocaleString('en-US', { hour: 'numeric' })
  const year = span > 300 * DAY
  return date.toLocaleString('en-US', {
    month: 'short',
    ...(year ? { year: 'numeric' } : { day: 'numeric' }),
  })
}

/** A rate over time: green when it rose over the range, red when it fell. */
export function RateChart({ points, range }: RateChartProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const width = useElementSize(root)?.width ?? 0
  const reduced = useReducedMotion() === true
  const [focus, setFocus] = useState<number>()

  const rates = points.map(({ rate }) => rate)
  const [low, high] = [Math.min(...rates), Math.max(...rates)]
  const room = (high - low) * 0.1 || 1
  const [floor, ceiling] = [low - room, high + room]
  const innerWidth = Math.max(0, width - INSET.left - INSET.right)
  const innerHeight = HEIGHT - INSET.top - INSET.bottom
  const toX = (i: number) => INSET.left + (i / (points.length - 1)) * innerWidth
  const toY = (rate: number) => INSET.top + ((ceiling - rate) / (ceiling - floor)) * innerHeight

  const line = points.map(({ rate }, i) => `${i ? 'L' : 'M'}${toX(i)} ${toY(rate)}`).join('')
  const area = `${line}V${HEIGHT - INSET.bottom}H${INSET.left}Z`
  const rising = rates[rates.length - 1] >= rates[0]
  const grid = Array.from(
    { length: GRID_LINES },
    (_, i) => floor + ((ceiling - floor) * i) / (GRID_LINES - 1),
  )
  const dates = Array.from({ length: DATE_LABELS }, (_, i) =>
    Math.round(((i + 0.5) / DATE_LABELS) * (points.length - 1)),
  )
  const shown = focus ?? points.length - 1
  const point = points[shown]

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left - INSET.left
    const nearest = Math.round((x / innerWidth) * (points.length - 1))
    setFocus(Math.min(points.length - 1, Math.max(0, nearest)))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setFocus(Math.min(points.length - 1, Math.max(0, shown + step)))
  }

  return (
    <div
      ref={root}
      role="slider"
      tabIndex={0}
      aria-label="Rate over time"
      aria-valuemin={0}
      aria-valuemax={points.length - 1}
      aria-valuenow={shown}
      aria-valuetext={`${toDateText(point.date, points)}: ${point.rate.toFixed(4)}`}
      data-slot="rate-chart"
      className={cn(
        'relative touch-pan-y rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring',
        rising ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400',
      )}
      style={{ height: HEIGHT }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setFocus(undefined)}
      onBlur={() => setFocus(undefined)}
      onKeyDown={handleKeyDown}
    >
      {width > 0 && (
        <svg aria-hidden width={width} height={HEIGHT} className="overflow-visible">
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity={0.25} />
              <stop offset="1" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
            <clipPath id={`${id}-reveal`}>
              <motion.rect
                key={range}
                x={0}
                y={-8}
                height={HEIGHT + 16}
                width={width + 8}
                style={{ originX: 0 }}
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={REVEAL}
              />
            </clipPath>
          </defs>
          <g className="fill-muted-foreground stroke-border text-[11px] tabular-nums">
            {grid.map((rate) => (
              <g key={rate}>
                <line x1={INSET.left} x2={width - INSET.right} y1={toY(rate)} y2={toY(rate)} />
                <text x={INSET.left - 8} y={toY(rate)} dy="0.35em" textAnchor="end" stroke="none">
                  {rate.toFixed(rate < 10 ? 3 : 1)}
                </text>
              </g>
            ))}
            {dates.map((i) => (
              <text key={i} x={toX(i)} y={HEIGHT - 4} textAnchor="middle" stroke="none">
                {toDateText(points[i].date, points)}
              </text>
            ))}
          </g>
          <g clipPath={`url(#${id}-reveal)`}>
            <path d={area} fill={`url(#${id}-fill)`} />
            <path d={line} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
            {focus !== undefined && (
              <line
                x1={toX(shown)}
                x2={toX(shown)}
                y1={INSET.top}
                y2={HEIGHT - INSET.bottom}
                stroke="currentColor"
                strokeOpacity={0.4}
              />
            )}
            <circle
              cx={toX(shown)}
              cy={toY(point.rate)}
              r={4.5}
              fill="currentColor"
              className="stroke-card"
              strokeWidth={2}
            />
          </g>
        </svg>
      )}
      {focus !== undefined && (
        <p
          className="pointer-events-none absolute top-0 rounded-lg border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md"
          style={{
            left: toX(shown),
            // stays inside the card at both ends
            translate: `${-100 * ((toX(shown) - INSET.left) / innerWidth)}% -50%`,
          }}
        >
          <span className="font-medium tabular-nums">{point.rate.toFixed(4)}</span>{' '}
          <span className="text-muted-foreground">{toDateText(point.date, points)}</span>
        </p>
      )}
    </div>
  )
}
