import type { RadialChartCardVariant } from './radial-chart-card.types'

export const VIEW = 240
export const CENTER = VIEW / 2
/** Outer edge of the outermost ring. */
export const OUTER = 112
/** Rings never close in tighter than this, so the middle stays open. */
export const INNER = 40

/** Height of the viewBox per variant; gauges leave the bottom empty, so it is cropped. */
export const VIEW_HEIGHT: Record<RadialChartCardVariant, number> = {
  plain: VIEW,
  labelled: VIEW,
  grid: VIEW,
  gauge: 206,
  'gauge-thin': 206,
  'half-stacked': 134,
}

export const GAUGE = { start: -135, sweep: 270 } as const
export const HALF = { start: -90, sweep: 180 } as const
/** Degrees left between half-stacked segments, so their rounded caps don't touch. */
export const SEGMENT_GAP = 16

export const DRAW_MS = 900
export const STAGGER_MS = 90
export const EASE_OUT_CSS = 'cubic-bezier(0.23, 1, 0.32, 1)'

export const DEFAULT_FORMAT = (value: number) => Math.round(value).toLocaleString()
