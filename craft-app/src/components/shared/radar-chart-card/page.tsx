import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { chartColor, type ChartColor } from '@/components/ui/chart-card'
import { RadarChartCard, type RadarChartCardVariant } from '@/components/ui/radar-chart-card'

const VARIANTS: readonly RadarChartCardVariant[] = ['filled', 'dotted', 'lines', 'score']

const ACCENT_NAMES: readonly ChartColor[] = [
  'lime',
  'blue',
  'lavender',
  'pink',
  'amber',
  'mint',
  'orange',
  'purple',
  'turquoise',
]

const AXES = ['Speed', 'Reliability', 'Usability', 'Security', 'Support', 'Value']

const PERIODS = ['This quarter', 'Last quarter', 'This year'] as const
type Period = (typeof PERIODS)[number]

// Survey scores out of 100: ours, the industry benchmark, and ours the period before.
const DATA: Record<Period, { ours: number[]; benchmark: number[]; previous: number[] }> = {
  'This quarter': {
    ours: [86, 78, 91, 72, 64, 82],
    benchmark: [70, 74, 68, 80, 71, 66],
    previous: [80, 75, 84, 70, 69, 77],
  },
  'Last quarter': {
    ours: [80, 75, 84, 70, 69, 77],
    benchmark: [69, 72, 67, 78, 70, 65],
    previous: [74, 77, 79, 61, 66, 72],
  },
  'This year': {
    ours: [83, 76, 88, 71, 66, 80],
    benchmark: [71, 73, 69, 79, 72, 67],
    previous: [72, 70, 77, 63, 60, 71],
  },
}

const DEFAULTS = {
  variant: 'filled' as RadarChartCardVariant,
  accent: 'lime' as ChartColor,
  compare: false,
  tiles: true,
}

const COMPONENT_DEFAULTS = { variant: 'filled', accent: 'lime', tiles: false }

const PROPS: DemoPropDoc[] = [
  { name: 'label', type: 'ReactNode', description: 'Header label while nothing is hovered.' },
  { name: 'axes', type: 'string[]', description: 'Axis names, clockwise from the top.' },
  {
    name: 'series',
    type: '{ id: string; label: string; color?: ChartColor; values: number[] }[]',
    description:
      'One or two series. The first drives the headline and defaults to the accent; later ones take the next palette colours (blue, lavender…).',
  },
  {
    name: 'previous',
    type: 'number[]',
    description: "The first series' values last period, for the delta chip and tile hints.",
  },
  { name: 'max', type: 'number', default: '100', description: 'Value at the outer ring.' },
  { name: 'levels', type: 'number', default: '4', description: 'Grid rings.' },
  {
    name: 'variant',
    type: "'filled' | 'dotted' | 'lines' | 'score'",
    default: "'filled'",
    description:
      'Area and stroke, dots on each vertex, outline only, or filled with a centre score.',
  },
  {
    name: 'tiles',
    type: 'boolean',
    default: 'false',
    description: 'A stat tile per axis under the chart.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'lime'",
    description: "Palette key for the first series' fill and stroke.",
  },
  {
    name: 'format',
    type: '(value: number) => string',
    default: 'rounded number',
    description: 'Formats the headline and tile values.',
  },
  { name: 'caption', type: 'ReactNode', description: 'Muted line under the headline at rest.' },
  {
    name: 'periods / period / onPeriodChange',
    type: 'readonly P[] / P / (period: P) => void',
    description: 'Shows a period select in the header when all three are given.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the card.' },
]

export function RadarChartCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { variant, accent, compare, tiles } = settings.values
  const [period, setPeriod] = useState<Period>('This quarter')
  const data = DATA[period]

  const series = [
    { id: 'ours', label: 'Our product', values: data.ours },
    ...(compare ? [{ id: 'benchmark', label: 'Industry', values: data.benchmark }] : []),
  ]

  const usage = toUsageSnippet({
    component: 'RadarChartCard',
    from: '@/components/ui/radar-chart-card',
    props: {
      label: 'Customer score',
      axes: { expression: 'axes' },
      series: { expression: compare ? '[ours, industry]' : '[ours]' },
      previous: { expression: 'lastQuarter' },
      variant,
      accent,
      tiles,
      caption: 'Average across six areas',
      periods: { expression: 'periods' },
      period: { expression: 'period' },
      onPeriodChange: { expression: 'setPeriod' },
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / radar-chart-card"
      title="Radar Chart Card"
      description="A radar chart in a dashboard card. Hover or arrow through the axes: the headline counts to that axis, its label darkens and every series marks its vertex with a pulsing dot. Switching periods morphs the shape rather than redrawing it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Variant"
            options={VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
          />
          <DemoControlGroup
            title="Accent"
            options={ACCENT_NAMES}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
            format={(name) => (
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px]" style={{ background: chartColor(name) }} />
                {name}
              </span>
            )}
          />
          <DemoSwitch
            label="Compare with industry"
            checked={compare}
            onCheckedChange={(next) => settings.set('compare', next)}
          />
          <DemoSwitch
            label="Stat tiles"
            checked={tiles}
            onCheckedChange={(next) => settings.set('tiles', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/radar-chart-card/'], usage, props: PROPS }}
    >
      <RadarChartCard
        className="max-w-md"
        label="Customer score"
        caption="Average across six areas"
        axes={AXES}
        series={series}
        previous={data.previous}
        variant={variant}
        accent={accent}
        tiles={tiles}
        periods={PERIODS}
        period={period}
        onPeriodChange={setPeriod}
      />
    </DemoPage>
  )
}
