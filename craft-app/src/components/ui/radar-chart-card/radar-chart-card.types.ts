import type { ReactNode } from 'react'

import type { ChartCardProps, ChartColor } from '@/components/ui/chart-card'

/**
 * - `filled`: translucent area with a stroke.
 * - `dotted`: a dot on every vertex over a dashed outline.
 * - `lines`: the outline alone.
 * - `score`: filled, with the average as a big score in the middle.
 */
export type RadarChartCardVariant = 'filled' | 'dotted' | 'lines' | 'score'

export type RadarChartCardSeries = {
  id: string
  label: string
  /** Palette colour. The first series defaults to the accent, later ones to the series palette. */
  color?: ChartColor
  /** One value per axis, in the order of `axes`. */
  values: number[]
}

export type RadarChartCardProps<P extends string = string> = Omit<ChartCardProps, 'title'> & {
  /** Header label while nothing is hovered. */
  label: ReactNode
  axes: string[]
  /** One or two series; the first one drives the headline. */
  series: RadarChartCardSeries[]
  /** The first series' values last period, for the delta chip. */
  previous?: number[]
  /** Value at the outer ring. @default 100 */
  max?: number
  /** Grid rings. @default 4 */
  levels?: number
  /** @default 'filled' */
  variant?: RadarChartCardVariant
  /** A stat tile per axis under the chart. @default false */
  tiles?: boolean
  /** Formats the headline and tile values. @default rounded number */
  format?: (value: number) => string
  /** Muted line under the headline while nothing is hovered. */
  caption?: ReactNode
  /** Shows a period select in the header when given with `period` and `onPeriodChange`. */
  periods?: readonly P[]
  period?: P
  onPeriodChange?: (period: NoInfer<P>) => void
  /** The first series' colour. @default 'lime' */
  accent?: ChartColor
  /** Headline while nothing is hovered. @default the first series' average */
  value?: number
  /** Muted line under the headline while an axis is active. @default "Series · of 100" */
  axisCaption?: (axis: number) => ReactNode
  /** Top-right slot when no period select is shown, e.g. a back button. */
  action?: ReactNode
  /** Sits to the right of the chart, or under it once the card is narrower than 40rem. */
  aside?: ReactNode
  /** Rendered under the chart, e.g. a list or a detail panel. */
  children?: ReactNode
}
