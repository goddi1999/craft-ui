import type { CSSProperties } from 'react'

import { CHARGE_COLORS } from '@/components/ui/charge-card'

import {
  BUNDESLAND_CODES,
  DEEP,
  EMPTY,
  LABEL_FLIP,
  MAP_CENTER,
  SHADE,
  SHADE_TURN,
  SIDEWAYS_COST,
  SOLO_PAD,
  SURFACE,
} from './germany-map.constants'
import { BUNDESLAENDER } from './germany-map.paths'
import type {
  BundeslandCode,
  BundeslandColor,
  BundeslandLook,
  LiftPose,
  MapOrder,
  MapPoint,
} from './germany-map.types'

const mix = (color: string, percent: number, other: string) =>
  `color-mix(in oklab, ${color} ${Math.round(percent)}%, ${other})`

/** The paint of a state: pale shades are mixed with the surface, deep ones with the far end. */
export function toInk(shade: number | null | undefined) {
  if (shade === undefined) return 'var(--land)'
  if (shade === null) return EMPTY
  const at = Math.min(1, Math.max(0, shade))
  if (at <= SHADE_TURN) {
    return mix('var(--land)', SHADE.palest + (at / SHADE_TURN) * (100 - SHADE.palest), SURFACE)
  }
  return mix('var(--land)', 100 - ((at - SHADE_TURN) / (1 - SHADE_TURN)) * SHADE.deepest, DEEP)
}

/** `--land` is the colour, `--ink` what is painted with: the colour or a shade of it. */
export const toPaintVars = (color: BundeslandColor, shade: number | null | undefined) =>
  ({ '--land': CHARGE_COLORS[color], '--ink': toInk(shade) }) as CSSProperties

/** One flat colour per look, the one a label has to be read on. `null` where there is no fill. */
export function toFlatFill(look: BundeslandLook, raised = false) {
  if (look === 'filled') return 'var(--ink)'
  if (look === 'matt') return mix('var(--ink)', 66, SURFACE)
  return raised ? mix('var(--ink)', 14, SURFACE) : null
}

/** Black or white, whichever reads on the fill. */
export const toLabelFill = (fill: string) =>
  `oklch(from ${fill} clamp(0.2, (${LABEL_FLIP} - l) * 1000, 1) 0 0)`

/** A filter inside an svg measures in its units, so the shadow grows with `unit`. */
export const toShadow = ({ y, blur, alpha }: LiftPose['shadow'], unit: number) =>
  `drop-shadow(0px ${y * unit}px ${blur * unit}px rgba(0, 0, 0, ${alpha}))`

const centerOf = (code: BundeslandCode): MapPoint => {
  const [x, y, width, height] = BUNDESLAENDER[code].box
  return { x: x + width / 2, y: y + height / 2 }
}

const ORDER_KEYS: Record<MapOrder, (point: MapPoint) => number> = {
  north: (point) => point.y,
  south: (point) => -point.y,
  west: (point) => point.x,
  center: (point) => Math.hypot(point.x - MAP_CENTER.x, point.y - MAP_CENTER.y),
}

/** Seconds each state waits for its entrance. */
export function toDelays(order: MapOrder, stagger: number) {
  const key = ORDER_KEYS[order]
  const sorted = [...BUNDESLAND_CODES].sort((a, b) => key(centerOf(a)) - key(centerOf(b)))
  return Object.fromEntries(sorted.map((code, index) => [code, index * stagger])) as Record<
    BundeslandCode,
    number
  >
}

/** Every value as a shade from 0 to 1, in `steps` shades. States without a value get `null`. */
export function toShades(
  values: Partial<Record<BundeslandCode, number>>,
  domain: readonly [number, number] | undefined,
  steps: number,
) {
  const given = Object.values(values)
  const [low, high] = domain ?? [Math.min(...given), Math.max(...given)]
  const range = high - low || 1
  return Object.fromEntries(
    BUNDESLAND_CODES.map((code) => {
      const value = values[code]
      if (value === undefined) return [code, null]
      const share = Math.min(1, Math.max(0, (value - low) / range))
      return [code, steps > 1 ? Math.round(share * (steps - 1)) / (steps - 1) : share]
    }),
  ) as Record<BundeslandCode, number | null>
}

const DIRECTIONS: Record<string, MapPoint> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

/** The state an arrow key leads to: the closest one that lies in that direction. */
export function toNeighbour(from: BundeslandCode, key: string): BundeslandCode | null {
  const direction = DIRECTIONS[key]
  if (!direction) return null
  const origin = centerOf(from)
  let best: { code: BundeslandCode; cost: number } | null = null
  for (const code of BUNDESLAND_CODES) {
    if (code === from) continue
    const center = centerOf(code)
    const [dx, dy] = [center.x - origin.x, center.y - origin.y]
    const along = dx * direction.x + dy * direction.y
    const sideways = Math.abs(dx * direction.y) + Math.abs(dy * direction.x)
    if (along <= 0 || sideways > along * SIDEWAYS_COST) continue
    const cost = along + sideways * SIDEWAYS_COST
    if (!best || cost < best.cost) best = { code, cost }
  }
  return best?.code ?? from
}

/** The view box of one state on its own, with room around it. */
export function toSoloViewBox(code: BundeslandCode) {
  const [x, y, width, height] = BUNDESLAENDER[code].box
  const pad = Math.max(width, height) * SOLO_PAD
  return [x - pad, y - pad, width + pad * 2, height + pad * 2].map((n) => n.toFixed(1)).join(' ')
}
