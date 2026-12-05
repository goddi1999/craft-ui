import type { ReactNode } from 'react'

import type { ChartCardProps, ChartColor } from '@/components/ui/chart-card'

export type ComboChartDatum = {
  /** Category on the x axis, e.g. "Mon" or "Mar". */
  label: string
  /** The volume, drawn as a bar on the left axis. */
  bar: number
  /** The rate, drawn as a point of the line on the right axis. */
  line: number
}

export type ComboChartCurve = 'smooth' | 'linear'

export type ComboChartCardProps = Omit<ChartCardProps, 'children' | 'title'> & {
  /** Card label over the headline, e.g. "Orders". */
  title: string
  data: ComboChartDatum[]
  /** Name of the bar series, e.g. "Orders". */
  barLabel: string
  /** Name of the line series, e.g. "Conversion". */
  lineLabel: string
  /** Formats bar values on the left axis, the headline and the tiles. @default toLocaleString */
  formatBar?: (value: number) => string
  /** Formats line values on the right axis, the caption and the tiles. @default toLocaleString */
  formatLine?: (value: number) => string
  /** Palette colour for the line. @default foreground at 70% */
  lineColor?: ChartColor
  /** Monotone curve through the points, or straight segments. @default 'smooth' */
  curve?: ComboChartCurve
  /** Height of the plot area in px. @default 200 */
  height?: number
  /** Total / average / peak tiles under the chart. @default true */
  showTiles?: boolean
  /** Bar total of the previous period; adds a delta chip to the headline. */
  previousTotal?: number
  /** Top-right slot, e.g. a `ChartCardPeriod`. */
  action?: ReactNode
}
