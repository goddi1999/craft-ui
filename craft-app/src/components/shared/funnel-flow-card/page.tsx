import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CHART_SERIES, ChartCardPeriod, type ChartColor } from '@/components/ui/chart-card'
import {
  FunnelFlowCard,
  type FunnelFlowStage,
  type FunnelFlowTone,
} from '@/components/ui/funnel-flow-card'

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

const TONES: readonly FunnelFlowTone[] = ['solid', 'fade']

const STAGE_NAMES = ['Visited', 'Viewed product', 'Added to cart', 'Checkout', 'Purchased']

const toStages = (values: number[]): FunnelFlowStage[] =>
  STAGE_NAMES.map((label, index) => ({ label, value: values[index] }))

const PERIODS = {
  'Last 7 days': { stages: toStages([18400, 11200, 4680, 2310, 1490]), previousValue: 1320 },
  'Last 30 days': { stages: toStages([76200, 44800, 19100, 9870, 6420]), previousValue: 6010 },
  'Last 90 days': { stages: toStages([221000, 134500, 55300, 27800, 18900]), previousValue: 17200 },
} satisfies Record<string, { stages: FunnelFlowStage[]; previousValue: number }>
type PeriodName = keyof typeof PERIODS
const PERIOD_NAMES = Object.keys(PERIODS) as PeriodName[]

const DEFAULTS = {
  accent: 'blue' as ChartColor,
  tone: 'solid' as FunnelFlowTone,
  stageColors: false,
  showTiles: true,
}

const COMPONENT_DEFAULTS = { accent: 'blue', tone: 'solid', showTiles: true }

const PROPS: DemoPropDoc[] = [
  { name: 'title', type: 'string', description: 'Card label over the headline.' },
  {
    name: 'stages',
    type: '{ label: string; value: number; color?: ChartColor }[]',
    description:
      "Left to right; each column's height is its share of the first stage. `color` gives a stage its own palette colour; it defaults to the accent.",
  },
  {
    name: 'formatValue',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Headline, column footers and tiles.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'blue'",
    description: 'A palette key for the bars or cells.',
  },
  {
    name: 'tone',
    type: "'solid' | 'fade'",
    default: "'solid'",
    description: 'Every column at full strength, or later stages stepping lighter.',
  },
  {
    name: 'height',
    type: 'number',
    default: '180',
    description: 'Height of the columns area in px.',
  },
  {
    name: 'showTiles',
    type: 'boolean',
    default: 'true',
    description: 'Entered, conversion and biggest-drop tiles.',
  },
  {
    name: 'previousValue',
    type: 'number',
    description: 'Last-stage value of the previous period; adds a delta chip to the headline.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot, e.g. a `ChartCardPeriod`.' },
]

export function FunnelFlowCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, tone, stageColors, showTiles } = settings.values
  const [period, setPeriod] = useState<PeriodName>('Last 30 days')
  const { previousValue } = PERIODS[period]
  const stages = stageColors
    ? PERIODS[period].stages.map((stage, index) => ({ ...stage, color: CHART_SERIES[index] }))
    : PERIODS[period].stages

  const usage = toUsageSnippet({
    component: 'FunnelFlowCard',
    from: '@/components/ui/funnel-flow-card',
    props: {
      title: 'Purchases',
      stages: { expression: 'stages' },
      previousValue: { expression: 'previousValue' },
      accent,
      tone,
      showTiles,
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / funnel-flow-card"
      title="Funnel Flow Card"
      description="A horizontal funnel that flows left to right. Each stage is a column sized by its share of the first, joined to the next by a tapering band, so the drop-off reads at a glance. Hover or arrow through a stage to count the headline to it, with the drop from the stage before."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={ACCENT_NAMES}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoControlGroup
            title="Tone"
            options={TONES}
            value={tone}
            onChange={(next) => settings.set('tone', next)}
          />
          <DemoSwitch
            label="Colour per stage"
            checked={stageColors}
            onCheckedChange={(next) => settings.set('stageColors', next)}
          />
          <DemoSwitch
            label="Tiles"
            checked={showTiles}
            onCheckedChange={(next) => settings.set('showTiles', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/funnel-flow-card/', 'src/components/ui/chart-card/'],
        usage,
        props: PROPS,
      }}
    >
      <div className="w-full max-w-[680px]">
        <FunnelFlowCard
          title="Purchases"
          stages={stages}
          previousValue={previousValue}
          accent={accent}
          tone={tone}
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
