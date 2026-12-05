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
import {
  ComboChartCard,
  type ComboChartCurve,
  type ComboChartDatum,
} from '@/components/ui/combo-chart-card'

const ACCENTS: readonly ChartColor[] = [
  'blue',
  'lime',
  'lavender',
  'pink',
  'amber',
  'mint',
  'orange',
]

const LINE_COLORS = ['muted', 'amber', 'pink', 'ink'] as const
type LineColorName = (typeof LINE_COLORS)[number]

const CURVES: readonly ComboChartCurve[] = ['smooth', 'linear']

const toData = (labels: string[], orders: number[], conversion: number[]): ComboChartDatum[] =>
  labels.map((label, index) => ({ label, bar: orders[index], line: conversion[index] }))

const PERIODS = {
  'Last 7 days': {
    data: toData(
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      [182, 214, 198, 241, 263, 305, 276],
      [2.8, 3.1, 2.9, 3.4, 3.6, 4.1, 3.8],
    ),
    previousTotal: 1580,
  },
  'Last 6 months': {
    data: toData(
      ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      [4820, 5110, 4960, 5480, 6120, 7340],
      [2.6, 2.9, 2.7, 3.1, 3.3, 3.9],
    ),
    previousTotal: 30200,
  },
  'Last 12 months': {
    data: toData(
      ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      [3900, 4100, 4380, 4210, 4650, 4590, 4820, 5110, 4960, 5480, 6120, 7340],
      [2.3, 2.4, 2.6, 2.5, 2.8, 2.7, 2.6, 2.9, 2.7, 3.1, 3.3, 3.9],
    ),
    previousTotal: 52400,
  },
} satisfies Record<string, { data: ComboChartDatum[]; previousTotal: number }>
type PeriodName = keyof typeof PERIODS
const PERIOD_NAMES = Object.keys(PERIODS) as PeriodName[]

const formatOrders = (value: number) => Math.round(value).toLocaleString()
const formatRate = (value: number) => `${value.toFixed(1)}%`

const DEFAULTS = {
  accent: 'blue' as ChartColor,
  lineColor: 'muted' as LineColorName,
  curve: 'smooth' as ComboChartCurve,
  showTiles: true,
}

const COMPONENT_DEFAULTS = { accent: 'blue', curve: 'smooth', showTiles: true }

const PROPS: DemoPropDoc[] = [
  { name: 'title', type: 'string', description: 'Card label over the headline.' },
  {
    name: 'data',
    type: '{ label: string; bar: number; line: number }[]',
    description: 'One category per entry: the bar (volume) and the line point (rate).',
  },
  { name: 'barLabel', type: 'string', description: 'Name of the bar series, e.g. "Orders".' },
  { name: 'lineLabel', type: 'string', description: 'Name of the line series, e.g. "Conversion".' },
  {
    name: 'formatBar',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Left axis, headline and tiles.',
  },
  {
    name: 'formatLine',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Right axis, caption and the average tile.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'blue'",
    description: 'Palette key for the bars.',
  },
  {
    name: 'lineColor',
    type: 'ChartColor',
    default: 'foreground at 70%',
    description: 'Palette key for the line and its pulsing point; muted foreground when unset.',
  },
  {
    name: 'curve',
    type: "'smooth' | 'linear'",
    default: "'smooth'",
    description: 'Monotone curve (never overshoots) or straight segments.',
  },
  {
    name: 'height',
    type: 'number',
    default: '200',
    description: 'Plot height in px; the width follows the card.',
  },
  {
    name: 'showTiles',
    type: 'boolean',
    default: 'true',
    description: 'Total, average and peak tiles.',
  },
  {
    name: 'previousTotal',
    type: 'number',
    description: 'Bar total of the previous period; adds a delta chip to the headline.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot, e.g. a `ChartCardPeriod`.' },
]

export function ComboChartCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, lineColor, curve, showTiles } = settings.values
  const [period, setPeriod] = useState<PeriodName>('Last 6 months')
  const { data, previousTotal } = PERIODS[period]

  const usage = toUsageSnippet({
    component: 'ComboChartCard',
    from: '@/components/ui/combo-chart-card',
    props: {
      title: 'Orders',
      data: { expression: 'data' },
      barLabel: 'Orders',
      lineLabel: 'Conversion',
      formatLine: { expression: '(value) => `${value.toFixed(1)}%`' },
      previousTotal: { expression: 'previousTotal' },
      accent,
      lineColor: lineColor === 'muted' ? undefined : lineColor,
      curve,
      showTiles,
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / combo-chart-card"
      title="Combo Chart Card"
      description="Volume and rate on one canvas: rounded bars on the left axis and a smooth line on its own right axis. Hover or arrow through a category to read it; its bar takes the full accent, the rest step back, a pulsing point marks the line and the headline counts to that category."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={ACCENTS}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoControlGroup
            title="Line colour"
            options={LINE_COLORS}
            value={lineColor}
            onChange={(next) => settings.set('lineColor', next)}
          />
          <DemoControlGroup
            title="Curve"
            options={CURVES}
            value={curve}
            onChange={(next) => settings.set('curve', next)}
          />
          <DemoSwitch
            label="Tiles"
            checked={showTiles}
            onCheckedChange={(next) => settings.set('showTiles', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/combo-chart-card/', 'src/components/ui/chart-card/'],
        usage,
        props: PROPS,
      }}
    >
      <div className="w-full max-w-[640px]">
        <ComboChartCard
          title="Orders"
          data={data}
          barLabel="Orders"
          lineLabel="Conversion"
          formatBar={formatOrders}
          formatLine={formatRate}
          previousTotal={previousTotal}
          accent={accent}
          lineColor={lineColor === 'muted' ? undefined : lineColor}
          curve={curve}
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
