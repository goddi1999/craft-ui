import { CENTER, GAUGE, HALF, INNER, OUTER, SEGMENT_GAP } from './radial-chart-card.constants'
import type {
  RadialArc,
  RadialChartCardItem,
  RadialChartCardVariant,
} from './radial-chart-card.types'

const round = (value: number) => Math.round(value * 100) / 100
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Point at `radius`, `degrees` clockwise from 12 o'clock. */
export function polar(radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180
  return {
    x: round(CENTER + Math.sin(radians) * radius),
    y: round(CENTER - Math.cos(radians) * radius),
  }
}

/** A clockwise arc path; sweeps over 180° are split so a full circle still draws. */
export function arcPath(radius: number, start: number, sweep: number) {
  const parts = Math.max(1, Math.ceil(sweep / 180))
  const step = sweep / parts
  const from = polar(radius, start)
  let d = `M${from.x} ${from.y}`
  for (let part = 1; part <= parts; part += 1) {
    const to = polar(radius, start + step * part)
    d += `A${radius} ${radius} 0 0 1 ${to.x} ${to.y}`
  }
  return d
}

export const arcLength = (radius: number, sweep: number) => (radius * sweep * Math.PI) / 180

/** Value of a full ring for an item: its own `max`, else the largest value shown. */
export const itemMax = (item: RadialChartCardItem, items: RadialChartCardItem[]) =>
  item.max ?? Math.max(...items.map((entry) => entry.value))

export const isGauge = (variant: RadialChartCardVariant) =>
  variant === 'gauge' || variant === 'gauge-thin'

/** Where every arc of a variant sits. Gauges draw only `focus`, the hovered or first item. */
export function layoutArcs(
  variant: RadialChartCardVariant,
  items: RadialChartCardItem[],
  focus: number,
): RadialArc[] {
  if (variant === 'gauge' || variant === 'gauge-thin') {
    const thin = variant === 'gauge-thin'
    const stroke = thin ? 7 : 20
    const item = items[focus]
    return [
      {
        index: focus,
        radius: OUTER - stroke / 2 - (thin ? 16 : 6),
        stroke,
        ...GAUGE,
        fill: clamp01(item.value / itemMax(item, items)),
      },
    ]
  }

  if (variant === 'half-stacked') {
    const total = items.reduce((sum, item) => sum + item.value, 0)
    const shown = items.filter((item) => item.value > 0).length
    const usable = HALF.sweep - SEGMENT_GAP * Math.max(0, shown - 1)
    let start = HALF.start
    return items.flatMap((item, index) => {
      if (item.value <= 0) return []
      const sweep = (usable * item.value) / total
      const arc = { index, radius: OUTER - 14, stroke: 24, start, sweep, fill: 1 }
      start += sweep + SEGMENT_GAP
      return [arc]
    })
  }

  const band = Math.min((OUTER - INNER) / items.length, 26)
  const stroke = Math.round(band * 0.66)
  const sweep = variant === 'labelled' ? 270 : 360
  return items.map((item, index) => ({
    index,
    radius: OUTER - stroke / 2 - band * index,
    stroke,
    start: 0,
    sweep,
    fill: clamp01(item.value / itemMax(item, items)),
  }))
}

/** Next item for an arrow / Home / End key, or null for any other key. */
export function nextItem(key: string, active: number | null, count: number) {
  const moves: Record<string, number> = {
    ArrowRight: (active ?? -1) + 1,
    ArrowDown: (active ?? -1) + 1,
    ArrowLeft: (active ?? count) - 1,
    ArrowUp: (active ?? count) - 1,
    Home: 0,
    End: count - 1,
  }
  return key in moves ? (moves[key] + count) % count : null
}
