import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef } from 'react'

import { chartColor } from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  DIMMED_OPACITY,
  EASE_OUT,
  RING_BOX,
  RING_DRAW,
  RING_GAP,
  RING_STAGGER,
  RING_UPDATE,
  TRACK_OPACITY,
} from './activity-rings-card.constants'
import type { ActivityRing } from './activity-rings-card.types'
import { describeRing, ringPercent, ringProgress } from './activity-rings-card.utils'

const CENTER = RING_BOX / 2

type RingProps = {
  ring: ActivityRing
  /** 0 is the outermost; also orders the draw. */
  index: number
  radius: number
  stroke: number
  dimmed: boolean
  /** Tab stop of its own, when there are no tiles to focus instead. */
  focusable: boolean
  /** Id of the shared end-cap shadow filter. */
  shadowId: string
  reduceMotion: boolean
  pinned: boolean
  onActiveChange: (id: string | null) => void
  onPinnedChange: (id: string | null) => void
}

/**
 * One goal ring over its faint track, starting at twelve o'clock. Past the goal it keeps going
 * over itself in a deeper shade, with a shadowed end cap so the overlap reads, like Apple's.
 */
export function Ring({
  ring,
  index,
  radius,
  stroke,
  dimmed,
  focusable,
  shadowId,
  reduceMotion,
  pinned,
  onActiveChange,
  onPinnedChange,
}: RingProps) {
  const progress = ringProgress(ring)
  const drawn = useMotionValue(reduceMotion ? progress : 0)
  const hasDrawn = useRef(false)

  useEffect(() => {
    if (reduceMotion) {
      drawn.set(progress)
      return
    }
    // the first draw is staggered ring by ring; a new day just eases each ring to its value
    const transition = hasDrawn.current
      ? { duration: RING_UPDATE, ease: EASE_OUT }
      : { duration: RING_DRAW, delay: index * RING_STAGGER, ease: EASE_OUT }
    const controls = animate(drawn, progress, {
      ...transition,
      onComplete: () => {
        hasDrawn.current = true
      },
    })
    return () => controls.stop()
  }, [drawn, progress, index, reduceMotion])

  const firstLap = useTransform(drawn, (value) => Math.min(1, value))
  const overlap = useTransform(drawn, (value) => Math.min(1, Math.max(0, value - 1)))
  // a zero-length arc would still paint its round cap as a dot
  const visible = useTransform(drawn, (value) => (value > 0.001 ? 1 : 0))
  // the end cap rides the tip of the arc
  const capX = useTransform(drawn, (value) => CENTER + radius * Math.cos(value * 2 * Math.PI))
  const capY = useTransform(drawn, (value) => CENTER + radius * Math.sin(value * 2 * Math.PI))
  const capOpacity = useTransform(drawn, [1, 1.04], [0, 1])

  const color = chartColor(ring.color)
  const deeper = `color-mix(in oklab, ${color} 78%, black)`
  const circle = { cx: CENTER, cy: CENTER, r: radius, fill: 'none', strokeWidth: stroke }

  return (
    <g
      tabIndex={focusable ? 0 : undefined}
      role={focusable ? 'img' : undefined}
      aria-label={focusable ? describeRing(ring) : undefined}
      onPointerEnter={() => onActiveChange(ring.id)}
      onPointerLeave={() => onActiveChange(null)}
      onFocus={() => onActiveChange(ring.id)}
      onBlur={() => onActiveChange(null)}
      onClick={() => onPinnedChange(pinned ? null : ring.id)}
      className="group/ring cursor-pointer outline-none transition-opacity duration-200 ease-out"
      style={{ opacity: dimmed ? DIMMED_OPACITY : 1 }}
    >
      <circle {...circle} stroke={color} strokeOpacity={TRACK_OPACITY} />
      {/* starts at twelve o'clock and runs clockwise */}
      <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
        <motion.circle
          {...circle}
          stroke={color}
          strokeLinecap="round"
          style={{ pathLength: firstLap, opacity: visible }}
        />
        {progress > 1 && (
          <>
            {/* under the overlap, so only the shadow it casts ahead of the tip shows */}
            <motion.circle
              cx={capX}
              cy={capY}
              r={stroke / 2}
              fill={color}
              filter={`url(#${shadowId})`}
              style={{ opacity: capOpacity }}
            />
            <motion.circle
              {...circle}
              stroke={deeper}
              strokeLinecap="round"
              style={{ pathLength: overlap }}
            />
          </>
        )}
      </g>
      {/* a wider invisible stroke so the whole band is easy to hover */}
      <circle
        {...circle}
        strokeWidth={stroke + RING_GAP}
        stroke="transparent"
        pointerEvents="stroke"
      />
      {focusable && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={radius + stroke / 2 + 2}
          fill="none"
          strokeWidth={1.5}
          className="stroke-ring opacity-0 transition-opacity duration-150 group-focus-visible/ring:opacity-100"
        />
      )}
    </g>
  )
}

/** The soft shadow an overlapping end cap casts on the lap under it. */
export function CapShadow({ id, stroke }: { id: string; stroke: number }) {
  return (
    <defs>
      <filter id={id} x="-100%" y="-100%" width="300%" height="300%">
        <feDropShadow
          dx={0}
          dy={0}
          stdDeviation={stroke * 0.16}
          floodColor="black"
          floodOpacity={0.5}
        />
      </filter>
    </defs>
  )
}

type RingTileProps = {
  ring: ActivityRing
  /** Pinned by a click or tap, so it stays focused without hover (touch). */
  pinned: boolean
  dimmed: boolean
  onActiveChange: (id: string | null) => void
  onPinnedChange: (id: string | null) => void
}

/** A stat tile for one ring: coloured dot and label, value over goal, percent. */
export function RingTile({ ring, pinned, dimmed, onActiveChange, onPinnedChange }: RingTileProps) {
  return (
    <button
      type="button"
      aria-label={describeRing(ring)}
      aria-pressed={pinned}
      onClick={() => onPinnedChange(pinned ? null : ring.id)}
      onPointerEnter={() => onActiveChange(ring.id)}
      onPointerLeave={() => onActiveChange(null)}
      onFocus={() => onActiveChange(ring.id)}
      onBlur={() => onActiveChange(null)}
      className={cn(
        'flex min-w-0 flex-col gap-0.5 rounded-xl bg-background px-3 py-2.5 text-left outline-none transition-[opacity,background-color,transform] duration-200 ease-out hover:bg-background/70 dark:bg-muted dark:hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] motion-reduce:active:scale-100',
        dimmed && 'opacity-45',
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
        <span
          aria-hidden
          className="size-2.5 shrink-0 rounded-[3px]"
          style={{ background: chartColor(ring.color) }}
        />
        <span className="truncate">{ring.label}</span>
      </span>
      {/* Wraps instead of truncating, so "820/500 kcal" never loses its goal in a narrow tile. */}
      <span className="flex flex-wrap items-baseline text-sm font-semibold tabular-nums">
        {ring.value.toLocaleString()}
        <span className="text-xs font-normal whitespace-nowrap text-muted-foreground">
          /{ring.goal.toLocaleString()} {ring.unit}
        </span>
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{ringPercent(ring)}%</span>
    </button>
  )
}
