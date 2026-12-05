import { CHART_SERIES, chartColor } from '@/components/ui/chart-card'

import {
  SLEEP_CIRCUMFERENCE,
  SLEEP_COLORS,
  SLEEP_RATINGS,
  SLEEP_RING,
} from './sleep-score-card.constants'
import type { SleepMetric, SleepSegment } from './sleep-score-card.types'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** A `Date` or ISO date string as a local date. */
function toLocalDate(value: Date | string) {
  if (value instanceof Date) return value
  const match = ISO_DATE.exec(value)
  if (!match) return new Date(value)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

/** "29 Jun – 5 Jul" in the given locale. */
export function formatWeekRange(start: Date | string, locale: string) {
  const first = toLocalDate(start)
  const last = new Date(first)
  last.setDate(last.getDate() + 6)
  const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  return `${format.format(first)} – ${format.format(last)}`
}

export function defaultRate(percent: number) {
  return SLEEP_RATINGS.find((rating) => percent >= rating.min)?.label ?? 'Poor'
}

export function metricColor(metric: SleepMetric, index: number) {
  if (metric.color) return chartColor(metric.color)
  const fallback = [...SLEEP_COLORS, ...CHART_SERIES.filter((key) => !SLEEP_COLORS.includes(key))]
  return chartColor(fallback[index % fallback.length])
}

/** Lays the metrics around the ring, each sized by its share of the total max. */
export function toSegments(metrics: SleepMetric[]): SleepSegment[] {
  const total = metrics.reduce((sum, metric) => sum + metric.max, 0)
  let start = 0

  return metrics.map((metric, index) => {
    const span = total > 0 ? (metric.max / total) * SLEEP_CIRCUMFERENCE : 0
    // round caps reach stroke/2 past each end of the dash, so pull both ends in by that plus half the gap
    const inset = (SLEEP_RING.stroke + SLEEP_RING.gap) / 2
    const length = Math.max(0, span - inset * 2)
    const ratio = metric.max > 0 ? Math.min(1, Math.max(0, metric.score / metric.max)) : 0
    const segment = {
      metric,
      color: metricColor(metric, index),
      angle: ((start + inset) / SLEEP_CIRCUMFERENCE) * 360,
      length,
      filled: length * ratio,
    }
    start += span
    return segment
  })
}
