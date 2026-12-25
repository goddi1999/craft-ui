import { motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'

import { cn } from '@/lib/utils'

import {
  DASH,
  DOT_GAP,
  DRAW,
  FADE_SECONDS,
  MARCH_SECONDS,
  RISE,
  STROKE,
  SURFACE,
  TRAVEL,
} from './germany-map.constants'
import { BUNDESLAENDER } from './germany-map.paths'
import type { BundeslandShapeProps } from './germany-map.types'
import { toFlatFill, toPaintVars } from './germany-map.utils'

/**
 * One state as a bare `<g>`, for an `<svg>` of your own that uses the map's coordinates. It is
 * only the picture: its look, its entrance and what its border does. `Bundesland` puts it into
 * an `<svg>` of its own, `GermanyMap` puts all sixteen together.
 */
export function BundeslandShape({
  code,
  look = 'filled',
  color = 'violet',
  shade,
  entrance = 'none',
  delay = 0,
  border = 'still',
  raised = false,
  unit = 1,
  className,
  style,
  ...props
}: BundeslandShapeProps) {
  const gradientId = useId()
  const reducedMotion = useReducedMotion()
  const { path } = BUNDESLAENDER[code]

  const arrives = reducedMotion ? 'none' : entrance
  const moves = reducedMotion ? 'still' : border
  const lineOnly = look === 'outline' || look === 'dotted'
  const dashed = look === 'dotted' || moves === 'march'
  // a plain outline is its own pen; every other look is drawn first and then settles in
  const drawsItself = arrives === 'draw' && look === 'outline' && !dashed
  const hasPen = arrives === 'draw' && !drawsItself
  const settledAt = delay + DRAW.seconds

  const period = look === 'dotted' ? DOT_GAP * unit : (DASH.on + DASH.off) * unit
  const body = {
    d: path,
    fill: look === 'filled' ? `url(#${gradientId})` : (toFlatFill(look, raised) ?? 'transparent'),
    stroke: lineOnly ? 'var(--ink)' : SURFACE,
    strokeWidth:
      (look === 'dotted' ? STROKE.dotted : lineOnly ? STROKE.outline : STROKE.seam) * unit,
    strokeOpacity: lineOnly && moves === 'travel' ? 0.3 : 1,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
    strokeDasharray: !dashed
      ? undefined
      : look === 'dotted'
        ? `0 ${period}`
        : `${DASH.on * unit} ${DASH.off * unit}`,
  } as const

  const reveal =
    arrives === 'rise'
      ? {
          initial: { opacity: 0, y: RISE.y * unit, scale: RISE.scale },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { ...RISE.spring, delay, opacity: { duration: 0.25, delay } },
        }
      : arrives === 'fade' || hasPen
        ? {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            transition: hasPen
              ? { duration: DRAW.settle, delay: settledAt - DRAW.settle / 2 }
              : { duration: FADE_SECONDS, delay },
          }
        : { initial: false as const }

  return (
    <g
      data-slot="bundesland-shape"
      data-code={code}
      data-look={look}
      className={cn('outline-none', className)}
      style={{ ...toPaintVars(color, shade), ...style }}
      {...props}
    >
      {look === 'filled' ? (
        <linearGradient id={gradientId} x1="0" y1="0" x2="0.35" y2="1">
          <stop style={{ stopColor: 'color-mix(in oklab, var(--ink) 78%, white)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--ink)' }} />
          <stop offset="1" style={{ stopColor: 'color-mix(in oklab, var(--ink) 88%, black)' }} />
        </linearGradient>
      ) : null}
      {hasPen ? (
        <motion.path
          data-pen
          d={path}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={STROKE.pen * unit}
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: 0 }}
          transition={{
            pathLength: { duration: DRAW.seconds, delay, ease: DRAW.ease },
            opacity: { duration: DRAW.settle, delay: settledAt },
          }}
        />
      ) : null}
      <motion.g {...reveal}>
        {drawsItself ? (
          <motion.path
            {...body}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: DRAW.seconds, delay, ease: DRAW.ease }}
          />
        ) : moves === 'march' ? (
          <motion.path
            {...body}
            animate={{ strokeDashoffset: [0, -period] }}
            transition={{ duration: MARCH_SECONDS, ease: 'linear', repeat: Infinity }}
          />
        ) : (
          <path {...body} />
        )}
        {moves === 'travel' ? (
          <motion.path
            data-runner
            d={path}
            fill="none"
            stroke={lineOnly ? 'var(--ink)' : 'color-mix(in oklab, var(--ink) 22%, white)'}
            strokeWidth={STROKE.runner * unit}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{
              pathLength: TRAVEL.length,
              pathSpacing: 1 - TRAVEL.length,
              pathOffset: 0,
              opacity: drawsItself ? 0 : 1,
            }}
            animate={{ pathOffset: 1, opacity: 1 }}
            transition={{
              pathOffset: { duration: TRAVEL.seconds, ease: 'linear', repeat: Infinity },
              opacity: { duration: DRAW.settle, delay: drawsItself ? settledAt : 0 },
            }}
          />
        ) : null}
      </motion.g>
    </g>
  )
}
