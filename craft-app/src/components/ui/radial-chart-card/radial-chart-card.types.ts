import type { ReactNode } from 'react'

import type { ChartCardProps, ChartColor } from '@/components/ui/chart-card'

/**
 * - `plain`: one full ring per item.
 * - `labelled`: three-quarter rings with each label at the ring's start.
 * - `grid`: full rings over faint radial grid ticks.
 * - `gauge`: one thick 270° ring with its share in the centre.
 * - `gauge-thin`: the same as a thin ring with tick marks.
 * - `half-stacked`: a 180° gauge with every item as a segment.
 */
export type RadialChartCardVariant =
  'plain' | 'labelled' | 'grid' | 'gauge' | 'gauge-thin' | 'half-stacked'

export type RadialChartCardItem = {
  label: string
  value: number
  /** Value of a full ring. Defaults to the largest value among the items. */
  max?: number
  /** Palette colour. The first item defaults to the accent, the rest to the series palette. */
  color?: ChartColor
}

export type RadialChartCardProps<P extends string = string> = Omit<
  ChartCardProps,
  'children' | 'title'
> & {
  /** Header label while nothing is hovered. */
  label: ReactNode
  /** Rings from the outside in; for gauges, the ring shows the hovered item or the first one. */
  items: RadialChartCardItem[]
  /** Each item's value last period, in the same order, for the delta chip. */
  previous?: number[]
  /** @default 'plain' */
  variant?: RadialChartCardVariant
  /** A stat tile per item under the chart, with its colour swatch; replaces the legend. @default false */
  tiles?: boolean
  /** Formats the headline, legend and tile values. @default rounded number */
  format?: (value: number) => string
  /** Muted line under the headline while nothing is hovered. */
  caption?: ReactNode
  /** Shows a period select in the header when given with `period` and `onPeriodChange`. */
  periods?: readonly P[]
  period?: P
  onPeriodChange?: (period: NoInfer<P>) => void
  /** The first item's colour. @default 'lime' */
  accent?: ChartColor
}

/** One arc as drawn: where it sits and how much of it is filled. */
export type RadialArc = {
  index: number
  radius: number
  stroke: number
  /** Degrees clockwise from 12 o'clock. */
  start: number
  sweep: number
  /** 0–1 of the sweep that is filled. */
  fill: number
}
