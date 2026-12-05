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
  RadialChartCard,
  type RadialChartCardItem,
  type RadialChartCardVariant,
} from '@/components/ui/radial-chart-card'

const VARIANTS: readonly RadialChartCardVariant[] = [
  'plain',
  'labelled',
  'grid',
  'gauge',
  'gauge-thin',
  'half-stacked',
]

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

const PERIODS = ['This month', 'Last month', 'Last 90 days'] as const
type Period = (typeof PERIODS)[number]

const CHANNELS = ['Organic', 'Direct', 'Referral', 'Social', 'Email']
// Monthly session targets per channel.
const TARGETS = [6000, 4000, 3000, 2000, 1500]

// Sessions per channel: this period, and the period before for the deltas.
const DATA: Record<Period, { values: number[]; previous: number[]; months: number }> = {
  'This month': {
    values: [4820, 3140, 1960, 1210, 860],
    previous: [4410, 3260, 1720, 980, 910],
    months: 1,
  },
  'Last month': {
    values: [4410, 3260, 1720, 980, 910],
    previous: [4030, 2990, 1810, 1040, 770],
    months: 1,
  },
  'Last 90 days': {
    values: [13260, 9390, 5490, 3230, 2540],
    previous: [11870, 8820, 5130, 2610, 2380],
    months: 3,
  },
}

const DEFAULTS = {
  variant: 'plain' as RadialChartCardVariant,
  accent: 'lime' as ChartColor,
  rings: 5,
  tiles: true,
}

const COMPONENT_DEFAULTS = { variant: 'plain', accent: 'lime', tiles: false }

const PROPS: DemoPropDoc[] = [
  { name: 'label', type: 'ReactNode', description: 'Header label while nothing is hovered.' },
  {
    name: 'items',
    type: '{ label: string; value: number; max?: number; color?: ChartColor }[]',
    description:
      'Rings from the outside in. `max` is a full ring (defaults to the largest value); the first colour is the accent, the rest follow the series palette (blue, lavender, pink, amber…).',
  },
  {
    name: 'previous',
    type: 'number[]',
    description: 'Each item last period, for the delta chip and tile hints.',
  },
  {
    name: 'variant',
    type: "'plain' | 'labelled' | 'grid' | 'gauge' | 'gauge-thin' | 'half-stacked'",
    default: "'plain'",
    description:
      'Full rings, three-quarter rings labelled at their start, rings over a radial grid, a thick or thin 270° gauge of the hovered (or first) item, or a 180° gauge stacking every item.',
  },
  {
    name: 'tiles',
    type: 'boolean',
    default: 'false',
    description: 'A stat tile per item, with its colour swatch, in place of the legend.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'lime'",
    description: "Palette key for the first item's ring.",
  },
  {
    name: 'format',
    type: '(value: number) => string',
    default: 'rounded number',
    description: 'Formats the headline, legend and tile values.',
  },
  { name: 'caption', type: 'ReactNode', description: 'Muted line under the headline at rest.' },
  {
    name: 'periods / period / onPeriodChange',
    type: 'readonly P[] / P / (period: P) => void',
    description: 'Shows a period select in the header when all three are given.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the card.' },
]

export function RadialChartCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { variant, accent, rings, tiles } = settings.values
  const [period, setPeriod] = useState<Period>('This month')
  const data = DATA[period]

  const items: RadialChartCardItem[] = CHANNELS.slice(0, rings).map((label, index) => ({
    label,
    value: data.values[index],
    max: TARGETS[index] * data.months,
  }))
  const isGauge = variant === 'gauge' || variant === 'gauge-thin'

  const usage = toUsageSnippet({
    component: 'RadialChartCard',
    from: '@/components/ui/radial-chart-card',
    props: {
      label: 'Sessions by channel',
      items: { expression: 'channels' },
      previous: { expression: 'lastMonth' },
      variant,
      accent,
      tiles,
      caption: isGauge ? 'Organic, against target' : 'All channels',
      periods: { expression: 'periods' },
      period: { expression: 'period' },
      onPeriodChange: { expression: 'setPeriod' },
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / radial-chart-card"
      title="Radial Chart Card"
      description="Radial bars in a dashboard card: rounded arcs over a track that draw in one after another. Hover a ring, a segment or a legend row (or arrow through them) and it darkens a tone while the rest step back, and the headline counts to it."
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
          <DemoSlider
            label="Items"
            value={rings}
            onValueChange={(next) => settings.set('rings', next)}
            min={2}
            max={5}
          />
          <DemoSwitch
            label="Stat tiles"
            checked={tiles}
            onCheckedChange={(next) => settings.set('tiles', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/radial-chart-card/'], usage, props: PROPS }}
    >
      <RadialChartCard
        className="max-w-md"
        label="Sessions by channel"
        caption={isGauge ? 'Organic, against target' : 'All channels'}
        items={items}
        previous={data.previous.slice(0, rings)}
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
