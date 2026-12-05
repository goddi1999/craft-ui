import type { ComponentProps, ComponentType, ReactNode } from 'react'

import type { ChartCardDelta, ChartColor } from '@/components/ui/chart-card'

/** One funnel stage, widest (top) first. */
export type StageBarsStage = {
  label: string
  value: number
  /** Small icon inside the start of the pill, e.g. a lucide icon. */
  icon?: ComponentType<{ className?: string }>
  /** Palette key. @default the nth series colour */
  color?: ChartColor
}

export type StageBarsCardProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  /** Top stage first; every bar's width is its share of the top stage. */
  stages: StageBarsStage[]
  /** Headline label. @default 'Pipeline' */
  title?: string
  /** Chip next to the headline, e.g. from `describeDelta(current, previous)`. */
  delta?: ChartCardDelta
  /** Top-right slot, e.g. a `ChartCardPeriod`. */
  action?: ReactNode
  /** Muted share of the top stage after each value. @default true */
  showShare?: boolean
  /** One tile per stage with its colour. @default true */
  showTiles?: boolean
  /** Formats values in rows, tiles and the headline. @default toLocaleString */
  format?: (value: number) => string
}
