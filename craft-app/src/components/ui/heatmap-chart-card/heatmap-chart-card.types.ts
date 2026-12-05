import type { ReactNode } from 'react'

import type { ChartCardProps } from '@/components/ui/chart-card'

export type HeatmapCellShape = 'rounded' | 'square' | 'circle'

export type HeatmapChartCardProps = Omit<ChartCardProps, 'children' | 'title'> & {
  /** Card label over the headline, e.g. "Sessions". */
  title: string
  /** Row labels down the left, e.g. weekdays. */
  rows: string[]
  /** Column labels along the bottom, e.g. hours. */
  columns: string[]
  /** One value per cell: `values[row][column]`. */
  values: number[][]
  /** Formats the headline, tiles and cell labels. @default toLocaleString */
  formatValue?: (value: number) => string
  /** What one row is, for the tiles, e.g. "day". @default 'day' */
  rowNoun?: string
  /** What one column is, for the tiles, e.g. "hour". @default 'hour' */
  columnNoun?: string
  /** Show a column label every n columns. @default about 8 labels in all */
  columnLabelEvery?: number
  /** Cell corners. @default 'rounded' */
  cellShape?: HeatmapCellShape
  /** Peak / busiest row / busiest column tiles under the grid. @default true */
  showTiles?: boolean
  /** Total of the previous period; adds a delta chip to the headline. */
  previousTotal?: number
  /** Top-right slot, e.g. a `ChartCardPeriod`. */
  action?: ReactNode
}
