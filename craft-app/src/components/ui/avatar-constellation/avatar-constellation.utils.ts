import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { CONSTELLATION_COLORS } from './avatar-constellation.constants'
import type {
  AvatarConstellationColor,
  AvatarConstellationSatellite,
  AvatarConstellationShape,
  AvatarConstellationTileTone,
  AvatarConstellationTone,
} from './avatar-constellation.types'

/** Sets `--ac-color`, which the tone classes below paint with. */
export const colorStyle = (color: AvatarConstellationColor) =>
  ({
    '--ac-color': Object.hasOwn(CONSTELLATION_COLORS, color)
      ? CONSTELLATION_COLORS[color as keyof typeof CONSTELLATION_COLORS]
      : color,
  }) as CSSProperties

/** Backgrounds made from `--ac-color`. The pastel stays light in dark mode, a little deeper. */
export const TONE_CLASS: Record<AvatarConstellationTone, string> = {
  soft: 'bg-[color-mix(in_oklab,var(--ac-color)_30%,white)] dark:bg-[color-mix(in_oklab,var(--ac-color)_45%,white)]',
  solid: 'bg-(--ac-color)',
}

/** Plain and soft icons are the colour, darkened enough to read; solid ones turn black or white. */
export const TILE_TONE_CLASS: Record<AvatarConstellationTileTone, string> = {
  plain:
    'bg-card dark:bg-muted text-[oklch(from_var(--ac-color)_min(l,0.62)_c_h)] dark:text-[oklch(from_var(--ac-color)_max(l,0.68)_c_h)]',
  soft: cn(TONE_CLASS.soft, 'text-[oklch(from_var(--ac-color)_min(l,0.48)_c_h)]'),
  solid: cn(
    TONE_CLASS.solid,
    'text-[oklch(from_var(--ac-color)_clamp(0,(0.72_-_l)_*_1000,1)_0_0)]',
  ),
}

export const SHAPE_CLASS: Record<AvatarConstellationShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-[28%]',
  square: 'rounded-[12%]',
}

/** Moves a satellite along its line from the centre. */
export const spreadOut = (satellite: AvatarConstellationSatellite, spread: number) => ({
  ...satellite,
  x: 50 + (satellite.x - 50) * spread,
  y: 50 + (satellite.y - 50) * spread,
})

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const toDepth = (depth: number | undefined) => clamp(depth ?? 0.5, 0, 1)

/** Stacking order: far tiles tuck behind the centre disc (z 10), near ones sit in front. */
export const stackOrder = (depth: number) => (depth > 0.6 ? 20 : 1)

/** Deterministic 0-1 value per index, so drift is desynced yet stable across renders. */
const unit = (index: number, salt: number) => {
  const raw = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453
  return raw - Math.floor(raw)
}

/** Keyframes tracing a small circle, started at a per-tile phase. */
export function orbit(index: number) {
  const radius = 4 + unit(index, 1) * 5
  const phase = unit(index, 2) * Math.PI * 2
  const steps = 9
  const points = Array.from({ length: steps }, (_, step) => {
    const angle = phase + (step / (steps - 1)) * Math.PI * 2
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius }
  })
  return {
    x: points.map((point) => point.x),
    y: points.map((point) => point.y),
    duration: 9 + unit(index, 3) * 7,
  }
}

/** Unit vector pointing from the stage centre to a tile, and its distance (in %). */
export function outward(x: number, y: number) {
  const dx = x - 50
  const dy = y - 50
  const distance = Math.hypot(dx, dy) || 1
  return { ux: dx / distance, uy: dy / distance, distance }
}
