import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { chartColor, type ChartColor } from '@/components/ui/chart-card'
import {
  SankeyChartCard,
  type SankeyChartCardLink,
  type SankeyChartCardNode,
} from '@/components/ui/sankey-chart-card'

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

const COLUMNS = ['2 columns', '3 columns'] as const
type Columns = (typeof COLUMNS)[number]

const PERIODS = ['This week', 'Last week', 'This month'] as const
type Period = (typeof PERIODS)[number]

const formatHours = (value: number) => `${Math.round(value).toLocaleString()}h`

const PRODUCTS: SankeyChartCardNode[] = [
  { id: 'a', label: 'Product A' },
  { id: 'b', label: 'Product B' },
  { id: 'internal', label: 'Internal' },
]

// Tracked hours: kind of time → the apps it was spent in.
const APPS: SankeyChartCardNode[] = [
  { id: 'writing', label: 'Writing' },
  { id: 'browsing', label: 'Browsing' },
  { id: 'messaging', label: 'Messaging' },
  { id: 'calls', label: 'Video calls' },
  { id: 'other', label: 'Everything else' },
]

const TWO_NODES: SankeyChartCardNode[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'meetings', label: 'Meetings' },
  { id: 'breaks', label: 'Breaks' },
  { id: 'admin', label: 'Admin' },
  { id: 'learning', label: 'Learning' },
  ...APPS,
]

type AppHours = [number, number, number, number, number]

const twoColumnLinks = (rows: Record<string, AppHours>): SankeyChartCardLink[] =>
  Object.entries(rows).flatMap(([source, values]) =>
    APPS.flatMap((app, index) =>
      values[index] > 0 ? [{ source, target: app.id, value: values[index] }] : [],
    ),
  )

// Tracked hours: team → kind of work → project.
const THREE_NODES: SankeyChartCardNode[] = [
  { id: 'design', label: 'Design' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'building', label: 'Building' },
  { id: 'meetings', label: 'Meetings' },
  { id: 'reviews', label: 'Reviews' },
  ...PRODUCTS,
]

const THREE_WEEK: SankeyChartCardLink[] = [
  { source: 'design', target: 'building', value: 22 },
  { source: 'design', target: 'meetings', value: 8 },
  { source: 'design', target: 'reviews', value: 4 },
  { source: 'engineering', target: 'building', value: 52 },
  { source: 'engineering', target: 'meetings', value: 14 },
  { source: 'engineering', target: 'reviews', value: 18 },
  { source: 'building', target: 'a', value: 40 },
  { source: 'building', target: 'b', value: 26 },
  { source: 'building', target: 'internal', value: 8 },
  { source: 'meetings', target: 'a', value: 6 },
  { source: 'meetings', target: 'b', value: 5 },
  { source: 'meetings', target: 'internal', value: 11 },
  { source: 'reviews', target: 'a', value: 12 },
  { source: 'reviews', target: 'b', value: 8 },
  { source: 'reviews', target: 'internal', value: 2 },
]

const scaled = (links: SankeyChartCardLink[], factor: number) =>
  links.map((link) => ({ ...link, value: link.value * factor }))

type Dataset = { links: SankeyChartCardLink[]; previousTotal: number }

const DATA: Record<Columns, Record<Period, Dataset>> = {
  '2 columns': {
    'This week': {
      links: twoColumnLinks({
        focus: [12, 9, 4, 1, 6],
        meetings: [1, 2, 3, 10, 2],
        breaks: [0, 5, 3, 0, 4],
        admin: [2, 3, 5, 1, 3],
        learning: [2, 5, 0, 1, 2],
      }),
      previousTotal: 82,
    },
    'Last week': {
      links: twoColumnLinks({
        focus: [10, 8, 5, 2, 5],
        meetings: [1, 2, 2, 12, 3],
        breaks: [0, 4, 3, 0, 3],
        admin: [3, 2, 4, 1, 2],
        learning: [3, 4, 1, 1, 1],
      }),
      previousTotal: 85,
    },
    'This month': {
      links: twoColumnLinks({
        focus: [50, 37, 15, 5, 26],
        meetings: [4, 9, 13, 42, 7],
        breaks: [0, 21, 12, 0, 16],
        admin: [9, 12, 21, 4, 11],
        learning: [9, 19, 2, 4, 8],
      }),
      previousTotal: 331,
    },
  },
  '3 columns': {
    'This week': { links: THREE_WEEK, previousTotal: 109 },
    'Last week': { links: scaled(THREE_WEEK, 0.92), previousTotal: 101 },
    'This month': { links: scaled(THREE_WEEK, 4.07), previousTotal: 452 },
  },
}

const DEFAULTS = {
  columns: '2 columns' as Columns,
  accent: 'lime' as ChartColor,
  axisLabels: true,
  height: 280,
}

const COMPONENT_DEFAULTS = { accent: 'lime', height: 240 }

const PROPS: DemoPropDoc[] = [
  { name: 'label', type: 'ReactNode', description: 'Header label while nothing is hovered.' },
  {
    name: 'nodes',
    type: '{ id: string; label: string; column?: number; color?: ChartColor }[]',
    description:
      'Columns default to depth from the sources, with sinks in the last one. Each source takes its own palette colour (the accent first, then blue, lavender, pink…); sinks are grey.',
  },
  {
    name: 'links',
    type: '{ source: string; target: string; value: number }[]',
    description: 'Each flow; its ribbon is as thick as its value and tinted by its source.',
  },
  {
    name: 'previousTotal',
    type: 'number',
    description: 'Total flow last period, for the delta chip.',
  },
  {
    name: 'axisLabels',
    type: '[string, string]',
    description: 'Captions under the left and right columns.',
  },
  { name: 'height', type: 'number', default: '240', description: 'Chart height in px.' },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'lime'",
    description: 'Palette key for the first source; the others follow the series palette.',
  },
  {
    name: 'format',
    type: '(value: number) => string',
    default: 'rounded number',
    description: 'Formats the headline and the source values.',
  },
  { name: 'caption', type: 'ReactNode', description: 'Muted line under the headline at rest.' },
  {
    name: 'periods / period / onPeriodChange',
    type: 'readonly P[] / P / (period: P) => void',
    description: 'Shows a period select in the header when all three are given.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the card.' },
]

export function SankeyChartCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { columns, accent, axisLabels, height } = settings.values
  const [period, setPeriod] = useState<Period>('This week')
  const data = DATA[columns][period]
  const nodes = columns === '2 columns' ? TWO_NODES : THREE_NODES
  const captions: [string, string] =
    columns === '2 columns' ? ['Tracked time', 'Share of tracked time'] : ['Team', 'Project']

  const usage = toUsageSnippet({
    component: 'SankeyChartCard',
    from: '@/components/ui/sankey-chart-card',
    props: {
      label: 'Tracked time',
      caption: 'Logged this period',
      nodes: { expression: 'nodes' },
      links: { expression: 'links' },
      previousTotal: data.previousTotal,
      axisLabels: axisLabels
        ? { expression: `[${captions.map((text) => `'${text}'`).join(', ')}]` }
        : undefined,
      format: { expression: '(hours) => `${Math.round(hours)}h`' },
      accent,
      height,
      periods: { expression: 'periods' },
      period: { expression: 'period' },
      onPeriodChange: { expression: 'setPeriod' },
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / sankey-chart-card"
      title="Sankey Chart Card"
      description="Where the hours went, as a flow diagram in a dashboard card. Pills are as tall as their throughput and every ribbon takes its source's colour, so each team's time reads as one family. Hover or arrow to a node or a flow to isolate it; the headline follows."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Layout"
            options={COLUMNS}
            value={columns}
            onChange={(next) => settings.set('columns', next)}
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
            label="Column captions"
            checked={axisLabels}
            onCheckedChange={(next) => settings.set('axisLabels', next)}
          />
          <DemoSlider
            label="Height"
            value={height}
            onValueChange={(next) => settings.set('height', next)}
            min={180}
            max={340}
            step={10}
            unit="px"
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/sankey-chart-card/'], usage, props: PROPS }}
    >
      <SankeyChartCard
        className="max-w-xl"
        label="Tracked time"
        caption="Logged this period"
        nodes={nodes}
        links={data.links}
        previousTotal={data.previousTotal}
        axisLabels={axisLabels ? captions : undefined}
        format={formatHours}
        accent={accent}
        height={height}
        periods={PERIODS}
        period={period}
        onPeriodChange={setPeriod}
      />
    </DemoPage>
  )
}
