import type { ChartColor } from '@/components/ui/chart-card'

export const NODE_WIDTH = 10
export const NODE_GAP = 12
/** Space between a pill and its label. */
export const LABEL_GAP = 8
export const FONT_SIZE = 12
// Rough text widths at 12px, so the side columns can make room for labels before they render.
export const NAME_CHAR = 6.7
export const FIGURE_CHAR = 6.9

export const RIBBON_OPACITY = 0.35
export const RIBBON_OPACITY_HOT = 0.6
export const DIM_OPACITY = 0.15

/** Sinks stay neutral so the source colours carry the flows. */
export const SINK_COLOR: ChartColor = 'grey'
/** "Name · 22%" on sink labels. */
export const SHARE_SEPARATOR = ' · '

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const DEFAULT_FORMAT = (value: number) => Math.round(value).toLocaleString()
