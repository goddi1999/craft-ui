import { CHART_SERIES, type ChartColor } from '@/components/ui/chart-card'

import type { StageBarsStage } from './stage-bars-card.types'

/** The stage's own colour, or the nth series colour. */
export function stageColor(stage: StageBarsStage, index: number): ChartColor {
  return stage.color ?? CHART_SERIES[index % CHART_SERIES.length]
}

/** Share of the top stage as a whole percent, 0 when the top stage is empty. */
export function stageShare(value: number, top: number) {
  return top > 0 ? Math.round((value / top) * 100) : 0
}
