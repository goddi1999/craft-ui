import type { ComponentProps, ComponentType, ReactNode } from 'react'

import type { ChartCardDelta, ChartColor } from '@/components/ui/chart-card'

import type { STAGE_BARS_MEASURES } from './stage-bars-card.constants'

/** One funnel stage, widest (top) first. */
export type StageBarsStage = {
  label: string
  /** Longer name for the headline while the stage is active. @default `label` */
  description?: string
  value: number
  /** Small icon inside the start of the pill, e.g. a lucide icon. */
  icon?: ComponentType<{ className?: string }>
  /** Palette key. @default the nth series colour */
  color?: ChartColor
  /** The part of `value` already done; drawn as a darker run at the start of the pill. */
  done?: number
}

export type StageBarsMeasure = (typeof STAGE_BARS_MEASURES)[number]

export type StageBarsCardProps = Omit<ComponentProps<'section'>, 'title'> & {
  /**
   * `value` draws each stage's size in its own colour, with the done part darker. `done` makes
   * every bar the whole stage: its own colour as far as it is done, grey for the rest, with the
   * percentage done beside it. @default 'value'
   */
  measure?: StageBarsMeasure
  /** Top stage first; every bar's width is its share of the largest stage. */
  stages: StageBarsStage[]
  /**
   * The whole the stages are parts of. When given, the headline shows it and every share is a
   * share of it. @default the top stage
   */
  total?: number
  /** Chip text while a stage is active. @default "42% of Visits" */
  shareLabel?: (share: number, stage: StageBarsStage) => string
  /** Called when a stage is clicked or activated with Enter / Space. */
  onStageSelect?: (stage: StageBarsStage, index: number) => void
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
  /** Rendered under the bars, e.g. a footnote or tiles. */
  children?: ReactNode
}
