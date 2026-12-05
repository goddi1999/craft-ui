import { CHART_COLORS, CHART_SERIES, type ChartColor } from './chart-card.constants'
import type { ChartCardDelta } from './chart-card.types'

/** "+12.4%" / "-3%" / "0%" from two values, toned up, down or neutral. */
export function describeDelta(current: number, previous: number): ChartCardDelta {
  if (previous === 0) return { label: 'New', tone: 'neutral' }
  const change = Math.round(((current - previous) / previous) * 1000) / 10
  if (change === 0) return { label: '0%', tone: 'neutral' }
  return { label: `${change > 0 ? '+' : ''}${change}%`, tone: change > 0 ? 'up' : 'down' }
}

/** The accent mixed into the card's track colour: `amount` 0 is the track, 1 is the accent. */
export function accentMix(amount: number) {
  const percent = Math.round(Math.min(1, Math.max(0, amount)) * 100)
  return `color-mix(in oklab, var(--chart-card-accent) ${percent}%, var(--chart-card-track))`
}

/** A palette key to its hex; any other CSS colour passes through unchanged. */
export function chartColor(color: ChartColor | (string & {})) {
  return color in CHART_COLORS ? CHART_COLORS[color as ChartColor] : color
}

/** The nth series colour, cycling through `CHART_SERIES`. */
export function seriesColor(index: number) {
  return CHART_COLORS[CHART_SERIES[index % CHART_SERIES.length]]
}
