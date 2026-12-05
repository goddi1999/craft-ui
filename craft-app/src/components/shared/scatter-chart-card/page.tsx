import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ChartCardPeriod, describeDelta, type ChartColor } from '@/components/ui/chart-card'
import { ScatterChartCard, type ScatterSeries } from '@/components/ui/scatter-chart-card'

const PERIODS = ['This quarter', 'Last quarter', 'This year'] as const
type Period = (typeof PERIODS)[number]

// [account, sessions, revenue, seats]
type Row = [string, number, number, number]

const DATA: Record<Period, { tiers: Record<string, Row[]>; previous: number }> = {
  'This quarter': {
    previous: 695,
    tiers: {
      Starter: [
        ['Pinecone Café', 12, 140, 3],
        ['Loft Studio', 18, 210, 4],
        ['Hartley & Co', 24, 180, 3],
        ['Mossbank', 31, 320, 6],
        ['Quill Press', 38, 290, 5],
        ['Brightside', 45, 380, 7],
      ],
      Growth: [
        ['Northwind', 42, 720, 12],
        ['Juniper Labs', 55, 880, 16],
        ['Fable Freight', 61, 830, 14],
        ['Oakline', 68, 960, 19],
        ['Corvid AI', 74, 910, 17],
        ['Tessellate', 83, 1040, 21],
      ],
      Scale: [
        ['Halcyon Health', 78, 1360, 34],
        ['Meridian Bank', 86, 1520, 42],
        ['Atlas Mobility', 92, 1430, 38],
        ['Vantage Retail', 98, 1650, 50],
      ],
    },
  },
  'Last quarter': {
    previous: 640,
    tiers: {
      Starter: [
        ['Pinecone Café', 9, 120, 3],
        ['Loft Studio', 15, 160, 3],
        ['Hartley & Co', 21, 150, 3],
        ['Mossbank', 27, 260, 5],
        ['Quill Press', 33, 240, 4],
      ],
      Growth: [
        ['Northwind', 38, 610, 10],
        ['Juniper Labs', 49, 760, 14],
        ['Fable Freight', 57, 700, 12],
        ['Oakline', 63, 880, 17],
        ['Tessellate', 77, 950, 19],
      ],
      Scale: [
        ['Halcyon Health', 72, 1240, 31],
        ['Meridian Bank', 81, 1390, 40],
        ['Vantage Retail', 90, 1480, 46],
      ],
    },
  },
  'This year': {
    previous: 2310,
    tiers: {
      Starter: [
        ['Pinecone Café', 48, 520, 3],
        ['Loft Studio', 66, 780, 4],
        ['Hartley & Co', 84, 640, 3],
        ['Mossbank', 112, 1180, 6],
        ['Quill Press', 131, 1050, 5],
        ['Brightside', 150, 1420, 7],
      ],
      Growth: [
        ['Northwind', 158, 2680, 12],
        ['Juniper Labs', 196, 3240, 16],
        ['Fable Freight', 215, 3010, 14],
        ['Oakline', 247, 3560, 19],
        ['Corvid AI', 262, 3380, 17],
      ],
      Scale: [
        ['Halcyon Health', 281, 4980, 34],
        ['Meridian Bank', 312, 5640, 42],
        ['Atlas Mobility', 336, 5210, 38],
        ['Vantage Retail', 358, 6120, 50],
      ],
    },
  },
}

const PALETTES = {
  series: undefined,
  cool: ['mint', 'blue', 'purple'],
  warm: ['amber', 'orange', 'red'],
} satisfies Record<string, ChartColor[] | undefined>
type Palette = keyof typeof PALETTES
const PALETTE_NAMES = Object.keys(PALETTES) as Palette[]

const DEFAULTS = {
  palette: 'series' as Palette,
  sized: true,
  showAxisLabels: true,
  showTiles: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'series',
    type: '{ name; points: { label; x; y; z? }[]; color?: ChartColor }[]',
    description:
      'One colour per series, defaulting to the series palette (lime, blue, lavender…). Both axes start at 0 and end on a readable tick.',
  },
  {
    name: 'title',
    type: 'string',
    default: "'Revenue per account'",
    description: 'Headline label.',
  },
  { name: 'value', type: 'number', default: 'mean y', description: 'Headline number.' },
  {
    name: 'delta',
    type: '{ label; tone }',
    description: 'Chip by the headline, e.g. `describeDelta(current, previous)`.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot, e.g. a `ChartCardPeriod`.' },
  {
    name: 'axisLabels',
    type: '[x: string, y: string]',
    description: 'Captions under the plot: y on the left, x on the right.',
  },
  {
    name: 'sizeRange',
    type: '[min: number, max: number]',
    default: '[5, 13]',
    description: 'Dot radius range in px, scaled by area from `z`.',
  },
  {
    name: 'showTiles',
    type: 'boolean',
    default: 'true',
    description: 'One tile per series with its average y.',
  },
  {
    name: 'format',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Formats the headline and tile numbers (ticks are always compact).',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the card. Other section props are spread.',
  },
]

export function ScatterChartCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { palette, sized, showAxisLabels, showTiles } = settings.values
  const [period, setPeriod] = useState<Period>('This quarter')

  const data = DATA[period]
  const series: ScatterSeries[] = Object.entries(data.tiers).map(([name, rows], index) => ({
    name,
    color: PALETTES[palette]?.[index],
    points: rows.map(([label, x, y, z]) => ({ label, x, y, z: sized ? z : undefined })),
  }))
  const allY = series.flatMap((group) => group.points.map((point) => point.y))
  const average = Math.round(allY.reduce((sum, y) => sum + y, 0) / allY.length)

  const usage = toUsageSnippet({
    component: 'ScatterChartCard',
    from: '@/components/ui/scatter-chart-card',
    props: {
      series: { expression: 'series' },
      delta: { expression: 'describeDelta(average, previousAverage)' },
      axisLabels: showAxisLabels ? { expression: "['Sessions', 'Revenue']" } : undefined,
      showTiles,
    },
    defaults: { showTiles: true },
  })

  return (
    <DemoPage
      eyebrow="ui / scatter-chart-card"
      title="Scatter Chart Card"
      description="A correlation view: one dot per record placed by two measures and sized by a third, grouped into coloured series. Dots pop in left to right; hover or focus one (arrow keys walk them in x order) to read that record in the headline while the other series fade back."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Palette"
            options={PALETTE_NAMES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
          />
          <DemoSwitch
            label="Size by seats (z)"
            checked={sized}
            onCheckedChange={(next) => settings.set('sized', next)}
          />
          <DemoSwitch
            label="Axis captions"
            checked={showAxisLabels}
            onCheckedChange={(next) => settings.set('showAxisLabels', next)}
          />
          <DemoSwitch
            label="Stat tiles"
            checked={showTiles}
            onCheckedChange={(next) => settings.set('showTiles', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/scatter-chart-card/'], usage, props: PROPS }}
    >
      <ScatterChartCard
        series={series}
        value={average}
        delta={describeDelta(average, data.previous)}
        action={
          <ChartCardPeriod<Period> periods={PERIODS} value={period} onValueChange={setPeriod} />
        }
        axisLabels={showAxisLabels ? ['Sessions', 'Revenue'] : undefined}
        showTiles={showTiles}
        className="max-w-md"
      />
    </DemoPage>
  )
}
