import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ChartCardPeriod, type ChartColor } from '@/components/ui/chart-card'
import { HeatmapChartCard, type HeatmapCellShape } from '@/components/ui/heatmap-chart-card'

const ACCENT_NAMES: readonly ChartColor[] = [
  'blue',
  'lime',
  'lavender',
  'pink',
  'amber',
  'mint',
  'orange',
  'purple',
  'turquoise',
]

const SHAPES: readonly HeatmapCellShape[] = ['rounded', 'square', 'circle']

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOURS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`)

/** Small seeded PRNG so the demo data is the same on every load. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const bump = (hour: number, centre: number, width: number) =>
  Math.exp(-((hour - centre) ** 2) / (2 * width ** 2))

/** Sessions by weekday × hour: a workday morning and afternoon peak, later and softer weekends. */
function sessions(seed: number, scale: number) {
  const random = seeded(seed)
  return DAYS.map((_, day) => {
    const weekend = day >= 5
    return HOURS.map((_, hour) => {
      const shape = weekend
        ? 0.55 * bump(hour, 12, 3) + 0.65 * bump(hour, 20, 2.2)
        : bump(hour, 10.5, 2) + 0.9 * bump(hour, 15, 2.2) + 0.35 * bump(hour, 21, 1.6)
      return Math.round(scale * (shape * 120 + random() * 14 + 2))
    })
  })
}

/** A period's grid and the previous period's total, `change` below or above this one. */
function period(values: number[][], change: number) {
  const total = values.flat().reduce((sum, value) => sum + value, 0)
  return { values, previousTotal: Math.round(total / (1 + change)) }
}

const PERIODS = {
  'This week': period(sessions(7, 1), 0.084),
  'Last week': period(sessions(19, 0.92), -0.052),
  'Last 4 weeks': period(sessions(41, 3.9), 0.137),
}
type PeriodName = keyof typeof PERIODS
const PERIOD_NAMES = Object.keys(PERIODS) as PeriodName[]

const DEFAULTS = {
  accent: 'blue' as ChartColor,
  cellShape: 'rounded' as HeatmapCellShape,
  showTiles: true,
}

const COMPONENT_DEFAULTS = { accent: 'blue', cellShape: 'rounded', showTiles: true }

const PROPS: DemoPropDoc[] = [
  { name: 'title', type: 'string', description: 'Card label over the headline.' },
  { name: 'rows', type: 'string[]', description: 'Row labels down the left, e.g. weekdays.' },
  { name: 'columns', type: 'string[]', description: 'Column labels along the bottom, e.g. hours.' },
  { name: 'values', type: 'number[][]', description: 'One value per cell, `values[row][column]`.' },
  {
    name: 'formatValue',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Headline, tiles and cell labels.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'blue'",
    description: 'A palette key for the bars or cells.',
  },
  {
    name: 'cellShape',
    type: "'rounded' | 'square' | 'circle'",
    default: "'rounded'",
    description: 'Cell corners, also used by the legend.',
  },
  {
    name: 'columnLabelEvery',
    type: 'number',
    default: 'about 8 labels',
    description: 'Show a column label every n columns.',
  },
  {
    name: 'rowNoun',
    type: 'string',
    default: "'day'",
    description: 'What one row is, for the tiles.',
  },
  {
    name: 'columnNoun',
    type: 'string',
    default: "'hour'",
    description: 'What one column is, for the tiles and caption.',
  },
  {
    name: 'showTiles',
    type: 'boolean',
    default: 'true',
    description: 'Peak, busiest row and busiest column tiles.',
  },
  {
    name: 'previousTotal',
    type: 'number',
    description: 'Total of the previous period; adds a delta chip to the headline.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot, e.g. a `ChartCardPeriod`.' },
]

export function HeatmapChartCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, cellShape, showTiles } = settings.values
  const [period, setPeriod] = useState<PeriodName>('This week')
  const { values, previousTotal } = PERIODS[period]

  const usage = toUsageSnippet({
    component: 'HeatmapChartCard',
    from: '@/components/ui/heatmap-chart-card',
    props: {
      title: 'Sessions',
      rows: { expression: "['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" },
      columns: { expression: 'hours' },
      values: { expression: 'sessions' },
      previousTotal: { expression: 'previousTotal' },
      accent,
      cellShape,
      showTiles,
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / heatmap-chart-card"
      title="Heatmap Chart Card"
      description="When things happen, weekday by hour. Every cell mixes the accent into the card's track by its share of the peak, so the ramp follows the theme in light and dark. Hover a cell or arrow through the grid: it rings, its row and column labels light up and the headline counts to that slot."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={ACCENT_NAMES}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoControlGroup
            title="Cell shape"
            options={SHAPES}
            value={cellShape}
            onChange={(next) => settings.set('cellShape', next)}
          />
          <DemoSwitch
            label="Tiles"
            checked={showTiles}
            onCheckedChange={(next) => settings.set('showTiles', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/heatmap-chart-card/', 'src/components/ui/chart-card/'],
        usage,
        props: PROPS,
      }}
    >
      <div className="w-full max-w-[680px]">
        <HeatmapChartCard
          title="Sessions"
          rows={DAYS}
          columns={HOURS}
          values={values}
          previousTotal={previousTotal}
          accent={accent}
          cellShape={cellShape}
          showTiles={showTiles}
          action={
            <ChartCardPeriod<PeriodName>
              periods={PERIOD_NAMES}
              value={period}
              onValueChange={setPeriod}
            />
          }
        />
      </div>
    </DemoPage>
  )
}
