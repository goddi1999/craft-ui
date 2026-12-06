import { useEffect, useId, useRef, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import {
  ARC_RADIUS,
  ARROW,
  CHIP_OFFSET,
  EASE_IN_OUT,
  EASE_OUT,
  GUIDE_LABEL_OFFSET,
  MEASURE_FADE_MS,
  PILL_OFFSET,
  PIN_ARM,
  PIN_FADE_MS,
  PIN_IN_MS,
  PRESENCE_IN_MS,
  PRESENCE_OUT_MS,
} from './drafting-cursor.constants'
import type {
  DraftingCursorChip,
  DraftingCursorLineStyle,
  DraftingCursorMarker,
  DraftingCursorUnits,
  DraftingPoint,
} from './drafting-cursor.types'
import {
  fade,
  formatAxis,
  formatLength,
  measure,
  rulerTicks,
  unitSuffix,
  type Size,
} from './drafting-cursor.utils'
import type { MeasureState, PinState } from './use-drafting-cursor'

const ACCENT = 'var(--dc-accent)'
const MONO = 'font-mono tabular-nums'

const DASH: Record<DraftingCursorLineStyle, string | undefined> = {
  solid: undefined,
  dashed: '5 4',
  dotted: '1 3',
}

// keep hairlines on whole pixels
const snap = (value: number, width: number) =>
  Math.round(width) % 2 === 1 ? Math.round(value - 0.5) + 0.5 : Math.round(value)

type RulersProps = {
  size: Size
  origin: DraftingPoint
  depth: number
  spacing: number
  pointer: DraftingPoint | null
  visible: boolean
  introMs: number
}

/** Ticks along the top and left edges, with the pointer marked in the accent colour. */
export function Rulers({ size, origin, depth, spacing, pointer, visible, introMs }: RulersProps) {
  const top = useRef<SVGSVGElement>(null)
  const left = useRef<SVGSVGElement>(null)
  const played = useRef(false)

  // the first time the rulers show, they draw in from the origin along their edge
  useEffect(() => {
    if (!visible || played.current || size.width === 0) return
    played.current = true
    if (introMs <= 0) return
    const timing = { duration: introMs, easing: EASE_OUT, fill: 'backwards' as const }
    top.current?.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, timing)
    left.current?.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, timing)
  }, [visible, introMs, size.width])

  const length = (rank: 0 | 1 | 2) => depth * (rank === 2 ? 0.5 : rank === 1 ? 0.35 : 0.2)
  const strength = (rank: 0 | 1 | 2) => (rank === 2 ? 0.55 : rank === 1 ? 0.4 : 0.28)
  const near = spacing * 5
  const font = Math.max(7, Math.min(11, depth * 0.45))

  const xTicks = rulerTicks(size.width, origin.x, spacing)
  const yTicks = rulerTicks(size.height, origin.y, spacing)

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={fade(visible, PRESENCE_IN_MS, PRESENCE_OUT_MS)}
    >
      <svg
        ref={top}
        className="absolute top-0 left-0 overflow-visible"
        width={size.width}
        height={depth}
      >
        {xTicks.map((tick) => {
          const x = snap(tick.at, 1)
          const lit = pointer !== null && Math.abs(pointer.x - tick.at) < near
          return (
            <g key={tick.at}>
              <line
                x1={x}
                x2={x}
                y1={0}
                y2={length(tick.rank)}
                stroke="currentColor"
                strokeOpacity={strength(tick.rank)}
              />
              {tick.rank === 2 ? (
                <text
                  x={x + 3}
                  y={depth * 0.5 + font * 0.35}
                  fontSize={font}
                  fill="currentColor"
                  fillOpacity={lit ? 0.95 : 0.45}
                  fontWeight={lit ? 600 : 400}
                  className={MONO}
                >
                  {tick.value}
                </text>
              ) : null}
            </g>
          )
        })}
        {pointer ? (
          <line
            x1={snap(pointer.x, 1.5)}
            x2={snap(pointer.x, 1.5)}
            y1={0}
            y2={depth}
            stroke={ACCENT}
            strokeWidth={1.5}
          />
        ) : null}
      </svg>
      <svg
        ref={left}
        className="absolute top-0 left-0 overflow-visible"
        width={depth}
        height={size.height}
      >
        {yTicks.map((tick) => {
          const y = snap(tick.at, 1)
          const lit = pointer !== null && Math.abs(pointer.y - tick.at) < near
          return (
            <g key={tick.at}>
              <line
                y1={y}
                y2={y}
                x1={0}
                x2={length(tick.rank)}
                stroke="currentColor"
                strokeOpacity={strength(tick.rank)}
              />
              {tick.rank === 2 ? (
                <text
                  transform={`translate(${depth * 0.5 + font * 0.35} ${y - 3}) rotate(-90)`}
                  fontSize={font}
                  fill="currentColor"
                  fillOpacity={lit ? 0.95 : 0.45}
                  fontWeight={lit ? 600 : 400}
                  className={MONO}
                >
                  {tick.value}
                </text>
              ) : null}
            </g>
          )
        })}
        {pointer ? (
          <line
            y1={snap(pointer.y, 1.5)}
            y2={snap(pointer.y, 1.5)}
            x1={0}
            x2={depth}
            stroke={ACCENT}
            strokeWidth={1.5}
          />
        ) : null}
      </svg>
    </div>
  )
}

type CrosshairProps = {
  size: Size
  pointer: DraftingPoint
  width: number
  opacity: number
  gap: number
  edgeFade: number
  lineStyle: DraftingCursorLineStyle
  marker: DraftingCursorMarker
  markerSize: number
  style: CSSProperties
}

/** Two hairlines through the pointer, broken by a small gap around the marker. */
export function Crosshair({
  size,
  pointer,
  width,
  opacity,
  gap,
  edgeFade,
  lineStyle,
  marker,
  markerSize,
  style,
}: CrosshairProps) {
  const id = useId()
  const x = snap(pointer.x, width)
  const y = snap(pointer.y, width)
  const fadeStop = `${Math.min(50, edgeFade * 50)}%`
  const fadeEnd = `${100 - Math.min(50, edgeFade * 50)}%`
  const stroke = {
    stroke: 'currentColor',
    strokeOpacity: opacity,
    strokeWidth: width,
    strokeDasharray: DASH[lineStyle],
    strokeLinecap: lineStyle === 'dotted' ? ('round' as const) : undefined,
  }
  const r = markerSize / 2

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={size.width}
      height={size.height}
      style={style}
    >
      {edgeFade > 0 ? (
        <defs>
          <linearGradient id={`${id}h`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity={0} />
            <stop offset={fadeStop} stopColor="white" />
            <stop offset={fadeEnd} stopColor="white" />
            <stop offset="100%" stopColor="white" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}v`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity={0} />
            <stop offset={fadeStop} stopColor="white" />
            <stop offset={fadeEnd} stopColor="white" />
            <stop offset="100%" stopColor="white" stopOpacity={0} />
          </linearGradient>
          <mask id={`${id}mh`} maskUnits="userSpaceOnUse">
            <rect width={size.width} height={size.height} fill={`url(#${id}h)`} />
          </mask>
          <mask id={`${id}mv`} maskUnits="userSpaceOnUse">
            <rect width={size.width} height={size.height} fill={`url(#${id}v)`} />
          </mask>
        </defs>
      ) : null}
      <g mask={edgeFade > 0 ? `url(#${id}mv)` : undefined} {...stroke}>
        {y - gap > 0 ? <line x1={x} x2={x} y1={0} y2={y - gap} /> : null}
        {y + gap < size.height ? <line x1={x} x2={x} y1={y + gap} y2={size.height} /> : null}
      </g>
      <g mask={edgeFade > 0 ? `url(#${id}mh)` : undefined} {...stroke}>
        {x - gap > 0 ? <line y1={y} y2={y} x1={0} x2={x - gap} /> : null}
        {x + gap < size.width ? <line y1={y} y2={y} x1={x + gap} x2={size.width} /> : null}
      </g>
      {marker === 'dot' ? <circle cx={pointer.x} cy={pointer.y} r={r} fill={ACCENT} /> : null}
      {marker === 'ring' ? (
        <circle cx={pointer.x} cy={pointer.y} r={r} fill="none" stroke={ACCENT} strokeWidth={1.5} />
      ) : null}
      {marker === 'cross' ? (
        <path
          d={`M${pointer.x - r} ${pointer.y - r}L${pointer.x + r} ${pointer.y + r}M${pointer.x + r} ${pointer.y - r}L${pointer.x - r} ${pointer.y + r}`}
          stroke={ACCENT}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      ) : null}
    </svg>
  )
}

type ChipProps = {
  pointer: DraftingPoint
  origin: DraftingPoint
  size: Size
  units: DraftingCursorUnits
  variant: Exclude<DraftingCursorChip, 'off'>
  label?: string
  style: CSSProperties
}

const CHIP_SURFACE: Record<ChipProps['variant'], string> = {
  ink: 'bg-foreground text-background',
  accent: 'bg-[var(--dc-accent)] text-white',
  outline: 'border bg-background/85 text-foreground backdrop-blur-sm',
}

/** The live X/Y readout beside the pointer; flips to the other side near the right and bottom edges. */
export function Chip({ pointer, origin, size, units, variant, label, style }: ChipProps) {
  const flipX = pointer.x > size.width - 130
  const flipY = pointer.y > size.height - 44
  const x = pointer.x + (flipX ? -CHIP_OFFSET : CHIP_OFFSET)
  const y = pointer.y + (flipY ? -CHIP_OFFSET : CHIP_OFFSET)

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0"
      style={{
        ...style,
        transform: `translate(${x}px, ${y}px) translate(${flipX ? '-100%' : '0'}, ${flipY ? '-100%' : '0'})`,
      }}
    >
      <div
        className={cn(
          'flex items-center gap-1.5 rounded-[5px] px-1.5 py-[3px] text-[11px] leading-none whitespace-nowrap shadow-sm',
          MONO,
          CHIP_SURFACE[variant],
        )}
      >
        {label ? <span className="font-sans font-medium">{label}</span> : null}
        <span className="opacity-55">X</span>
        <span className="font-semibold">{formatAxis(pointer.x - origin.x, size.width, units)}</span>
        <span className="ml-1 opacity-55">Y</span>
        <span className="font-semibold">
          {formatAxis(pointer.y - origin.y, size.height, units)}
        </span>
      </div>
    </div>
  )
}

type MeasureProps = {
  item: MeasureState
  size: Size
  units: DraftingCursorUnits
}

const chevron = (tip: DraftingPoint, angle: number) => {
  const a1 = angle + Math.PI - 0.5
  const a2 = angle + Math.PI + 0.5
  return `M${tip.x + Math.cos(a1) * ARROW} ${tip.y + Math.sin(a1) * ARROW}L${tip.x} ${tip.y}L${tip.x + Math.cos(a2) * ARROW} ${tip.y + Math.sin(a2) * ARROW}`
}

/** A measurement: the accent line, dashed dx/dy guides with their values, the angle arc and the pill. */
export function Measure({ item, size, units }: MeasureProps) {
  const { from, to } = item
  const { length, angle } = measure(from, to)
  const dx = to.x - from.x
  const dy = to.y - from.y
  const theta = Math.atan2(dy, dx)
  const corner = { x: to.x, y: from.y }
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }

  // the pill sits off the line on the side away from the guides
  let nx = -Math.sin(theta)
  let ny = Math.cos(theta)
  if (nx * (mid.x - corner.x) + ny * (mid.y - corner.y) < 0) {
    nx = -nx
    ny = -ny
  }
  const pill = { x: mid.x + nx * PILL_OFFSET, y: mid.y + ny * PILL_OFFSET }

  const r = Math.min(ARC_RADIUS, length * 0.4)
  const a0 = dx >= 0 ? 0 : Math.PI
  let delta = theta - a0
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta <= -Math.PI) delta += Math.PI * 2
  const arc = `M${from.x + Math.cos(a0) * r} ${from.y + Math.sin(a0) * r}A${r} ${r} 0 0 ${delta > 0 ? 1 : 0} ${from.x + Math.cos(theta) * r} ${from.y + Math.sin(theta) * r}`

  const fading = item.phase === 'fade'
  const showDx = Math.abs(dx) >= 1
  const showDy = Math.abs(dy) >= 1

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        opacity: fading ? 0 : 1,
        transition: fading ? `opacity ${MEASURE_FADE_MS}ms ${EASE_IN_OUT}` : 'none',
      }}
    >
      <svg className="absolute inset-0 overflow-visible" width={size.width} height={size.height}>
        <g stroke="currentColor" strokeOpacity={0.45} strokeDasharray="4 4" fill="none">
          {showDx ? <line x1={from.x} y1={snap(from.y, 1)} x2={to.x} y2={snap(from.y, 1)} /> : null}
          {showDy ? <line x1={snap(to.x, 1)} y1={from.y} x2={snap(to.x, 1)} y2={to.y} /> : null}
        </g>
        <g fill="currentColor" fillOpacity={0.65} fontSize={10} className={MONO}>
          {showDx && Math.abs(dx) > 24 ? (
            <text
              x={mid.x}
              y={dy > 0 ? from.y - GUIDE_LABEL_OFFSET + 3 : from.y + GUIDE_LABEL_OFFSET + 7}
              textAnchor="middle"
            >
              {formatAxis(Math.abs(dx), size.width, units)}
            </text>
          ) : null}
          {showDy && Math.abs(dy) > 16 ? (
            <text
              x={to.x + (dx >= 0 ? GUIDE_LABEL_OFFSET : -GUIDE_LABEL_OFFSET)}
              y={mid.y + 3.5}
              textAnchor={dx >= 0 ? 'start' : 'end'}
            >
              {formatAxis(Math.abs(dy), size.height, units)}
            </text>
          ) : null}
        </g>
        {r > 4 && showDx && showDy ? (
          <path d={arc} fill="none" stroke="currentColor" strokeOpacity={0.6} />
        ) : null}
        <g
          stroke={ACCENT}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
          {length > ARROW * 2 ? (
            <>
              <path d={chevron(to, theta)} />
              <path d={chevron(from, theta + Math.PI)} />
            </>
          ) : null}
        </g>
      </svg>
      <div
        className="absolute top-0 left-0"
        style={{ transform: `translate(${pill.x}px, ${pill.y}px) translate(-50%, -50%)` }}
      >
        <div
          className={cn(
            'flex items-center gap-1 rounded-[4px] px-1.5 py-[3px] text-[11px] leading-none font-semibold whitespace-nowrap text-white',
            MONO,
          )}
          style={{ backgroundColor: ACCENT }}
        >
          <span>{formatLength(length, size, units)}</span>
          <span className="font-normal text-white/60">{unitSuffix(units)}</span>
          <span className="ml-1">{Math.round(angle)}°</span>
        </div>
      </div>
    </div>
  )
}

type PinProps = {
  pin: PinState
  origin: DraftingPoint
  size: Size
  units: DraftingCursorUnits
  reduced: boolean
}

/** A dropped pin: an accent plus with its coordinates. */
export function Pin({ pin, origin, size, units, reduced }: PinProps) {
  const leaving = pin.leaving !== null
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0"
      style={{ transform: `translate(${pin.x}px, ${pin.y}px)` }}
    >
      <div
        className={cn(
          'origin-top-left',
          // pops in from 60 % on first paint; leaving only fades
          !reduced && 'starting:scale-[0.6] starting:opacity-0',
        )}
        style={{
          opacity: leaving ? 0 : 1,
          transition: leaving
            ? `opacity ${PIN_FADE_MS}ms ${EASE_IN_OUT}`
            : `opacity ${PIN_IN_MS}ms ${EASE_OUT}, scale ${PIN_IN_MS}ms ${EASE_OUT}`,
        }}
      >
        <svg className="absolute -top-2 -left-2 overflow-visible" width={16} height={16}>
          <path
            d={`M8 ${8 - PIN_ARM}V${8 + PIN_ARM}M${8 - PIN_ARM} 8H${8 + PIN_ARM}`}
            stroke={ACCENT}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </svg>
        <span
          className={cn(
            'absolute bottom-1 left-2 text-[10px] leading-none whitespace-nowrap opacity-70',
            MONO,
          )}
        >
          {formatAxis(pin.x - origin.x, size.width, units)},{' '}
          {formatAxis(pin.y - origin.y, size.height, units)}
        </span>
      </div>
    </div>
  )
}
