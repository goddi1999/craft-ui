import { CHART_SERIES, chartColor, type ChartColor } from '@/components/ui/chart-card'

import { SCATTER_NICE_STEPS } from './scatter-chart-card.constants'
import type { ScatterDot, ScatterSeries } from './scatter-chart-card.types'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/** 0 / 550 / 1.1K / 1.7K. */
export function formatCompact(value: number) {
  return compact.format(value)
}

/** Ticks from 0 to a readable top, `intervals` steps apart. */
export function niceTicks(max: number, intervals: number) {
  if (max <= 0) return Array.from({ length: intervals + 1 }, (_, index) => index)
  const raw = max / intervals
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = (SCATTER_NICE_STEPS.find((nice) => nice * power >= raw) ?? 10) * power
  return Array.from({ length: intervals + 1 }, (_, index) => index * step)
}

/** The series' own palette key, or the nth series colour. */
export function seriesKey(series: ScatterSeries, index: number): ChartColor {
  return series.color ?? CHART_SERIES[index % CHART_SERIES.length]
}

export function mean(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
}

/** Every point as a placed dot, sorted left to right (the keyboard order). */
export function toDots(
  series: ScatterSeries[],
  xTop: number,
  yTop: number,
  [minRadius, maxRadius]: [number, number],
): ScatterDot[] {
  const zs = series.flatMap((group) => group.points.flatMap((point) => point.z ?? []))
  const zMin = Math.min(...zs)
  const zMax = Math.max(...zs)
  const middle = (minRadius + maxRadius) / 2

  // area-scaled, so a dot twice the z covers twice the ink
  const radiusFor = (z: number | undefined) => {
    if (z === undefined || zs.length === 0) return middle
    const t = zMax > zMin ? (z - zMin) / (zMax - zMin) : 0.5
    return Math.sqrt(minRadius ** 2 + t * (maxRadius ** 2 - minRadius ** 2))
  }

  return series
    .flatMap((group, seriesIndex) =>
      group.points.map((point, pointIndex) => ({
        key: `${seriesIndex}-${pointIndex}`,
        point,
        seriesIndex,
        color: chartColor(seriesKey(group, seriesIndex)),
        left: xTop > 0 ? Math.min(1, Math.max(0, point.x / xTop)) : 0,
        bottom: yTop > 0 ? Math.min(1, Math.max(0, point.y / yTop)) : 0,
        radius: radiusFor(point.z),
      })),
    )
    .sort((a, b) => a.point.x - b.point.x || a.point.y - b.point.y)
}
