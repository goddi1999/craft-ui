import { animate, useInView, useMotionValue, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT, COMPARE, DRAW_EASE, HEAD_R, PAD, SAMPLES, SCRUB_SPRING } from './reveal-line-chart.constants'
import type { RevealLineChartProps } from './reveal-line-chart.types'
import { buildCurve, clamp, yAt, type Curve } from './reveal-line-chart.utils'
import { useWidth } from './use-width'

const defaultFormat = (value: number) => value.toLocaleString('en-US')

/**
 * A dark line chart drawn only up to a moving head. It draws itself in from the left, then the
 * head follows the pointer, so both lines and the glowing area end where you point.
 */
export function RevealLineChart({
  data,
  compare,
  labels,
  height = 220,
  color = ACCENT,
  compareColor = COMPARE,
  autoPlay = true,
  duration = 1.1,
  formatValue = defaultFormat,
  label = 'Line chart',
  className,
}: RevealLineChartProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const reduced = useReducedMotion() ?? false
  const [rootRef, width] = useWidth<HTMLDivElement>()
  const inView = useInView(rootRef, { once: true, amount: 0.4 })
  const [index, setIndex] = useState<number | null>(null)

  // how much of the chart is drawn, 0 → 1; written to the svg directly, no re-render per frame
  const reveal = useMotionValue(autoPlay && !reduced ? 0 : 1)

  const clipRef = useRef<SVGRectElement>(null)
  const fadeRef = useRef<SVGLinearGradientElement>(null)
  const headRef = useRef<SVGCircleElement>(null)
  const compareHeadRef = useRef<SVGCircleElement>(null)

  const left = PAD.left
  const innerW = Math.max(1, width - PAD.left - PAD.right)
  const bottom = height - PAD.bottom

  const { main, other } = useMemo(() => {
    const values = [...data, ...(compare ?? [])]
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const lo = min - span * 0.35
    const hi = max + span * 0.08
    const toY = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * (bottom - PAD.top)
    const toPoints = (series: readonly number[]) =>
      series.map((v, i) => ({ x: left + (i / Math.max(1, series.length - 1)) * innerW, y: toY(v) }))
    return {
      main: buildCurve(toPoints(data), SAMPLES),
      other: compare?.length ? buildCurve(toPoints(compare), SAMPLES) : null,
    }
  }, [data, compare, left, innerW, bottom])

  const paint = useCallback(
    (f: number) => {
      const x = left + clamp(f, 0, 1) * innerW
      clipRef.current?.setAttribute('width', String(Math.max(0, x - left + 0.5)))
      fadeRef.current?.setAttribute('x2', String(Math.max(left + 1, x)))
      const place = (el: SVGCircleElement | null, curve: Curve | null) => {
        if (!el || !curve) return
        el.setAttribute('cx', String(x))
        el.setAttribute('cy', String(yAt(curve, x)))
        el.setAttribute('opacity', f > 0.004 ? '1' : '0')
      }
      place(headRef.current, main)
      place(compareHeadRef.current, other)
    },
    [left, innerW, main, other],
  )

  useEffect(() => {
    paint(reveal.get())
    return reveal.on('change', paint)
  }, [reveal, paint])

  // draw in once the chart is on screen
  useEffect(() => {
    if (!inView || !autoPlay || reduced) return
    reveal.set(0)
    const controls = animate(reveal, 1, { duration, ease: DRAW_EASE })
    return () => controls.stop()
  }, [inView, autoPlay, reduced, duration, reveal])

  const goTo = (f: number) => {
    if (reduced) {
      reveal.stop()
      reveal.set(f)
    } else animate(reveal, f, SCRUB_SPRING)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    goTo(clamp((event.clientX - rect.left - left) / innerW, 0, 1))
  }

  const onPointerLeave = () => {
    goTo(1)
    setIndex(null)
  }

  const last = data.length - 1
  const step = (next: number) => {
    const i = clamp(next, 0, last)
    setIndex(i)
    goTo(last > 0 ? i / last : 1)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = index ?? last
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') step(from - 1)
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') step(from + 1)
    else if (event.key === 'Home') step(0)
    else if (event.key === 'End') step(last)
    else if (event.key === 'Escape') {
      goTo(1)
      setIndex(null)
    } else return
    event.preventDefault()
  }

  const shown = index ?? last
  const valueText = [
    labels?.[shown] ?? `Point ${shown + 1} of ${data.length}`,
    formatValue(data[shown] ?? 0),
    compare?.[shown] !== undefined ? `compared with ${formatValue(compare[shown])}` : null,
  ]
    .filter(Boolean)
    .join(', ')

  const lineFadeEnd = left + innerW * 0.12
  // the grey line comes in later and softer than the accent, as in the reference
  const compareFadeEnd = left + innerW * 0.26

  return (
    <div
      ref={rootRef}
      data-slot="reveal-line-chart"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={shown}
      aria-valuetext={valueText}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerMove}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
      onBlur={() => setIndex(null)}
      className={cn(
        'relative w-full touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        className,
      )}
      style={{ height }}
    >
      {width > 0 ? (
        <svg width={width} height={height} className="block overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={`${id}-clip`}>
              <rect ref={clipRef} x={left - 0.5} y={-HEAD_R * 3} width={0} height={height + HEAD_R * 6} />
            </clipPath>
            {/* lines come out of nothing on the left */}
            <linearGradient id={`${id}-line`} gradientUnits="userSpaceOnUse" x1={left} x2={lineFadeEnd} y1={0} y2={0}>
              <stop offset="0" stopColor={color} stopOpacity={0} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <linearGradient id={`${id}-compare`} gradientUnits="userSpaceOnUse" x1={left} x2={compareFadeEnd} y1={0} y2={0}>
              <stop offset="0" stopColor={compareColor} stopOpacity={0} />
              <stop offset="1" stopColor={compareColor} />
            </linearGradient>
            {/* the area glows under the head and fades back toward the start */}
            <linearGradient id={`${id}-depth`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={PAD.top} y2={bottom}>
              <stop offset="0" stopColor={color} stopOpacity={0.34} />
              <stop offset="0.55" stopColor={color} stopOpacity={0.1} />
              <stop offset="1" stopColor={color} stopOpacity={0} />
            </linearGradient>
            <linearGradient ref={fadeRef} id={`${id}-trail`} gradientUnits="userSpaceOnUse" x1={left} x2={left + innerW} y1={0} y2={0}>
              <stop offset="0" stopColor="#fff" stopOpacity={0.15} />
              <stop offset="0.7" stopColor="#fff" stopOpacity={0.55} />
              <stop offset="1" stopColor="#fff" stopOpacity={1} />
            </linearGradient>
            <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
              <rect x={0} y={0} width={width} height={height} fill={`url(#${id}-trail)`} />
            </mask>
            <linearGradient id={`${id}-shade`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={PAD.top} y2={bottom}>
              <stop offset="0" stopColor="#fff" stopOpacity={0.035} />
              <stop offset="1" stopColor="#fff" stopOpacity={0} />
            </linearGradient>
          </defs>

          <g clipPath={`url(#${id}-clip)`}>
            {other ? (
              <>
                <path d={`${other.d} L${left + innerW},${bottom} L${left},${bottom} Z`} fill={`url(#${id}-shade)`} />
                <path
                  d={other.d}
                  fill="none"
                  stroke={`url(#${id}-compare)`}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </>
            ) : null}
            <path
              d={`${main.d} L${left + innerW},${bottom} L${left},${bottom} Z`}
              fill={`url(#${id}-depth)`}
              mask={`url(#${id}-mask)`}
            />
            <path
              d={main.d}
              fill="none"
              stroke={`url(#${id}-line)`}
              strokeWidth={2.5}
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 5px color-mix(in srgb, ${color} 45%, transparent))` }}
            />
          </g>

          {other ? <circle ref={compareHeadRef} r={HEAD_R - 0.5} fill={compareColor} opacity={0} /> : null}
          <circle
            ref={headRef}
            r={HEAD_R}
            fill={color}
            opacity={0}
            style={{ filter: `drop-shadow(0 0 6px color-mix(in srgb, ${color} 60%, transparent))` }}
          />
        </svg>
      ) : null}
    </div>
  )
}
