import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { useCountUp } from '@/components/ui/chart-card'

import { CENTER, DRAW_MS, EASE_OUT_CSS } from './radial-chart-card.constants'
import type { RadialArc } from './radial-chart-card.types'
import { arcLength, arcPath, polar } from './radial-chart-card.utils'

type ArcProps = {
  arc: RadialArc
  color: string
  /** Mount delay, so rings draw one after another. */
  delay: number
  active: boolean
  dimmed: boolean
}

/**
 * One rounded-cap arc. It draws in from its start on mount (stroke-dashoffset), and later
 * value changes slide the same offset, so a new period grows or shrinks each ring in place.
 */
export function RadialValueArc({ arc, color, delay, active, dimmed }: ArcProps) {
  const ref = useRef<SVGPathElement>(null)
  const reduced = useReducedMotion()
  const length = arcLength(arc.radius, arc.sweep)
  const offset = length * (1 - arc.fill)

  useEffect(() => {
    const path = ref.current
    if (!path || reduced) return
    const total = path.getTotalLength()
    const to = getComputedStyle(path).strokeDashoffset
    const animation = path.animate(
      [
        { strokeDashoffset: `${total}`, opacity: 0 },
        { opacity: 1, offset: 0.06 },
        { strokeDashoffset: to, opacity: 1 },
      ],
      { duration: DRAW_MS, delay, easing: EASE_OUT_CSS, fill: 'backwards' },
    )
    return () => animation.cancel()
    // Only the first draw is animated here; later values ride the CSS transition.
  }, [reduced, delay])

  return (
    <path
      ref={ref}
      d={arcPath(arc.radius, arc.start, arc.sweep)}
      fill="none"
      stroke={active ? `color-mix(in oklab, ${color} 78%, black)` : color}
      strokeWidth={arc.stroke}
      strokeLinecap="round"
      strokeDasharray={`${length} ${length}`}
      pointerEvents="none"
      style={{
        strokeDashoffset: offset,
        opacity: arc.fill === 0 ? 0 : dimmed ? 0.38 : 1,
        transition: `stroke-dashoffset 600ms ${EASE_OUT_CSS}, opacity 180ms ease-out, stroke 180ms ease-out`,
      }}
    />
  )
}

/** The rounded track an arc runs over. */
export function RadialTrack({ arc }: { arc: RadialArc }) {
  return (
    <path
      d={arcPath(arc.radius, arc.start, arc.sweep)}
      fill="none"
      stroke="var(--chart-card-track)"
      strokeWidth={arc.stroke}
      strokeLinecap="round"
      pointerEvents="none"
    />
  )
}

/** Short ticks just outside a thin gauge, longer at 0, 50 and 100 %. */
export function RadialGaugeTicks({ arc }: { arc: RadialArc }) {
  const count = 10
  return (
    <g
      aria-hidden
      stroke="color-mix(in oklab, var(--foreground) 22%, transparent)"
      strokeLinecap="round"
    >
      {Array.from({ length: count + 1 }, (_, index) => {
        const degrees = arc.start + (arc.sweep * index) / count
        const major = index % 5 === 0
        const from = polar(arc.radius + arc.stroke / 2 + 5, degrees)
        const to = polar(arc.radius + arc.stroke / 2 + (major ? 13 : 9), degrees)
        return (
          <line
            key={index}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            strokeWidth={major ? 1.75 : 1.25}
          />
        )
      })}
    </g>
  )
}

/** Faint spokes every 30° across the rings of the `grid` variant. */
export function RadialGrid({ from, to }: { from: number; to: number }) {
  return (
    <g
      aria-hidden
      stroke="color-mix(in oklab, var(--foreground) 14%, transparent)"
      strokeWidth={1}
      strokeDasharray="2 3"
    >
      {Array.from({ length: 12 }, (_, index) => {
        const start = polar(from, index * 30)
        const end = polar(to, index * 30)
        return <line key={index} x1={start.x} y1={start.y} x2={end.x} y2={end.y} />
      })}
    </g>
  )
}

type CentreProps = {
  value: number
  /** Formats the counted value; without it the value is rounded and `suffix` follows it, smaller. */
  format?: (value: number) => string
  suffix?: string
  caption: string
  size: number
  y: number
}

/** A counted figure in the middle of a gauge. */
export function RadialCentre({ value, format, suffix, caption, size, y }: CentreProps) {
  const shown = useCountUp(value)
  return (
    <g pointerEvents="none" textAnchor="middle" aria-hidden>
      <text
        x={CENTER}
        y={y}
        fontSize={size}
        fontWeight={600}
        className="fill-foreground tabular-nums"
      >
        {format ? format(shown) : Math.round(shown).toLocaleString()}
        {suffix && !format ? (
          <tspan fontSize={size * 0.48} dx={1} className="fill-muted-foreground">
            {suffix}
          </tspan>
        ) : null}
      </text>
      <text x={CENTER} y={y + 18} fontSize={10.5} className="fill-muted-foreground">
        {caption}
      </text>
    </g>
  )
}
