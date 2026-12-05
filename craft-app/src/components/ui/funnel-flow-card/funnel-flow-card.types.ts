import type { ReactNode } from 'react'

import type { ChartCardProps, ChartColor } from '@/components/ui/chart-card'

export type FunnelFlowStage = {
  /** Stage name under its column, e.g. "Checkout". */
  label: string
  /** People (or anything) that reached this stage. */
  value: number
  /** Palette colour for this stage's column and the connector leaving it. @default the card accent */
  color?: ChartColor
}

/** `solid`: every column at full strength. `fade`: later stages step lighter. */
export type FunnelFlowTone = 'solid' | 'fade'

export type FunnelFlowCardProps = Omit<ChartCardProps, 'children' | 'title'> & {
  /** Card label over the headline, e.g. "Checkout funnel". */
  title: string
  /** Stages left to right; each column's height is its share of the first. */
  stages: FunnelFlowStage[]
  /** Formats the headline, footers and tiles. @default toLocaleString */
  formatValue?: (value: number) => string
  /** Height of the columns area in px. @default 180 */
  height?: number
  tone?: FunnelFlowTone
  /** Entered / conversion / biggest-drop tiles under the funnel. @default true */
  showTiles?: boolean
  /** Last-stage value of the previous period; adds a delta chip to the headline. */
  previousValue?: number
  /** Top-right slot, e.g. a `ChartCardPeriod`. */
  action?: ReactNode
}
