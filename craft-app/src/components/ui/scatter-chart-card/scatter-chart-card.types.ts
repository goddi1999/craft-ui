import type { ComponentProps, ReactNode } from 'react'

import type { ChartCardDelta, ChartColor } from '@/components/ui/chart-card'

/** One record. Values should be 0 or more; both axes start at 0. */
export type ScatterPoint = {
  /** e.g. the account name, shown in the headline on hover. */
  label: string
  x: number
  y: number
  /** Optional third measure; sizes the dot by area. */
  z?: number
}

export type ScatterSeries = {
  /** e.g. "Starter". Labels the tile. */
  name: string
  points: ScatterPoint[]
  /** Palette key. @default the nth series colour */
  color?: ChartColor
}

export type ScatterChartCardProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  series: ScatterSeries[]
  /** Headline label. @default 'Revenue per account' */
  title?: string
  /** Headline number. @default the mean y of every point */
  value?: number
  /** Chip next to the headline, e.g. from `describeDelta`. */
  delta?: ChartCardDelta
  /** Top-right slot, e.g. a `ChartCardPeriod`. */
  action?: ReactNode
  /** Captions under the plot: `[x, y]`; y sits on the left, x on the right. */
  axisLabels?: [x: string, y: string]
  /** Smallest and largest dot radius in px when points carry `z`. @default [5, 13] */
  sizeRange?: [min: number, max: number]
  /** One tile per series with its average y. @default true */
  showTiles?: boolean
  /** Formats the headline and tile numbers. @default toLocaleString */
  format?: (value: number) => string
}

export type ScatterDot = {
  key: string
  point: ScatterPoint
  seriesIndex: number
  color: string
  /** Position in the plot as 0–1 fractions. */
  left: number
  bottom: number
  radius: number
}
