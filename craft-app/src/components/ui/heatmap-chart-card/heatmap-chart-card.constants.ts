import type { HeatmapCellShape } from './heatmap-chart-card.types'

export const CELL_SHAPE: Record<HeatmapCellShape, string> = {
  rounded: 'rounded-[4px]',
  square: 'rounded-[1px]',
  circle: 'rounded-full',
}

/** Lightest step still reads as "some" against the empty track. */
export const MIN_INTENSITY = 0.08

/** Steps in the less → more legend. */
export const LEGEND_STEPS = [0, 0.25, 0.5, 0.75, 1] as const

/** Delay per diagonal step of the entrance, in ms. */
export const STAGGER_MS = 12

export const TARGET_COLUMN_LABELS = 8
