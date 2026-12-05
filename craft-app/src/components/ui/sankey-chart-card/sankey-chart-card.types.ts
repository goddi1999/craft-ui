import type { ReactNode } from 'react'

import type { ChartCardProps, ChartColor } from '@/components/ui/chart-card'

export type SankeyChartCardNode = {
  id: string
  label: string
  /** 0-based column. Defaults to the node's depth from the sources; sinks go to the last column. */
  column?: number
  /** Palette colour for the pill and its outgoing ribbons. Sources default to the accent, then the
   * series palette (blue, lavender, pink…); sinks to grey. */
  color?: ChartColor
}

export type SankeyChartCardLink = { source: string; target: string; value: number }

export type SankeyChartCardProps<P extends string = string> = Omit<
  ChartCardProps,
  'children' | 'title'
> & {
  /** Header label while nothing is hovered. */
  label: ReactNode
  nodes: SankeyChartCardNode[]
  links: SankeyChartCardLink[]
  /** Total flow last period, for the delta chip. */
  previousTotal?: number
  /** Captions under the left and right columns, e.g. `['Tracked time', 'Share of tracked time']`. */
  axisLabels?: [string, string]
  /** Chart height in px. @default 240 */
  height?: number
  /** Formats the headline and the source values. @default rounded number */
  format?: (value: number) => string
  /** Muted line under the headline while nothing is hovered. */
  caption?: ReactNode
  /** Shows a period select in the header when given with `period` and `onPeriodChange`. */
  periods?: readonly P[]
  period?: P
  onPeriodChange?: (period: NoInfer<P>) => void
  /** The first source's colour. @default 'lime' */
  accent?: ChartColor
}

export type SankeyLaidNode = Omit<SankeyChartCardNode, 'color'> & {
  column: number
  value: number
  x: number
  y: number
  height: number
  color: string
  /** True for the first column (labelled with values) and the last (labelled with shares). */
  isSource: boolean
  isSink: boolean
}

export type SankeyLaidLink = SankeyChartCardLink & {
  index: number
  path: string
  color: string
}

/** What the pointer or keyboard is on. */
export type SankeyTarget = { kind: 'node'; id: string } | { kind: 'link'; index: number }
