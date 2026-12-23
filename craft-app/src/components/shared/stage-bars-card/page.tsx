import { Building2, Crown, Eye, UserPlus, Users, Zap } from 'lucide-react'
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
import { StageBarsCard, type StageBarsStage } from '@/components/ui/stage-bars-card'

const PERIODS = ['Last 7 days', 'Last 30 days', 'This quarter'] as const
type Period = (typeof PERIODS)[number]

const STAGES = [
  { label: 'Visits', icon: Eye },
  { label: 'Sign-up', icon: UserPlus },
  { label: 'Active', icon: Zap },
  { label: 'Pro', icon: Crown },
  { label: 'Team', icon: Users },
  { label: 'Enterprise', icon: Building2 },
]

// per period: this period's counts, and the previous period's top stage for the delta
const DATA: Record<Period, { values: number[]; previousTop: number }> = {
  'Last 7 days': { values: [1180, 790, 460, 250, 120, 40], previousTop: 1152 },
  'Last 30 days': { values: [5240, 3310, 2080, 1190, 520, 160], previousTop: 5610 },
  'This quarter': { values: [16420, 10870, 6950, 3720, 1640, 590], previousTop: 13980 },
}

const PALETTES = {
  series: undefined,
  cool: ['mint', 'turquoise', 'blue', 'purple', 'lavender', 'pink'],
  warm: ['amber', 'orange', 'red', 'pink', 'brown', 'grey'],
} satisfies Record<string, ChartColor[] | undefined>
type Palette = keyof typeof PALETTES
const PALETTE_NAMES = Object.keys(PALETTES) as Palette[]

const STAGE_COUNTS = [3, 4, 5, 6] as const

const DEFAULTS = {
  palette: 'series' as Palette,
  stageCount: 6 as (typeof STAGE_COUNTS)[number],
  showIcons: true,
  showShare: true,
  showTiles: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'stages',
    type: '{ label; value; icon?; color?: ChartColor }[]',
    description:
      'Top stage first. Each pill is its share of the top stage; `color` defaults to the nth series colour (lime, blue, lavender, pink, amber, mint…).',
  },
  { name: 'title', type: 'string', default: "'Pipeline'", description: 'Headline label.' },
  {
    name: 'delta',
    type: '{ label; tone }',
    description: 'Chip by the headline, e.g. `describeDelta(current, previous)`.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot, e.g. a `ChartCardPeriod`.' },
  {
    name: 'measure',
    type: "'value' | 'done'",
    default: "'value'",
    description:
      'done: every bar is the whole stage, in its own colour as far as its `done` part goes, grey after.',
  },
  {
    name: 'showShare',
    type: 'boolean',
    default: 'true',
    description: 'Muted share of the top stage after each value.',
  },
  {
    name: 'showTiles',
    type: 'boolean',
    default: 'true',
    description: 'One tile per stage, three to a row.',
  },
  {
    name: 'format',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Formats values in the headline, rows and tiles.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the card. Other section props are spread.',
  },
]

export function StageBarsCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { palette, stageCount, showIcons, showShare, showTiles } = settings.values
  const [period, setPeriod] = useState<Period>('Last 7 days')

  const data = DATA[period]
  const colors = PALETTES[palette]
  const stages: StageBarsStage[] = STAGES.slice(0, stageCount).map((stage, index) => ({
    label: stage.label,
    value: data.values[index],
    icon: showIcons ? stage.icon : undefined,
    color: colors?.[index],
  }))

  const usage = toUsageSnippet({
    component: 'StageBarsCard',
    from: '@/components/ui/stage-bars-card',
    props: {
      stages: { expression: 'stages' },
      delta: { expression: 'describeDelta(visits, previousVisits)' },
      action: {
        expression:
          '<ChartCardPeriod<Period> periods={periods} value={period} onValueChange={setPeriod} />',
      },
      showShare,
      showTiles,
    },
    defaults: { showShare: true, showTiles: true },
  })

  return (
    <DemoPage
      eyebrow="ui / stage-bars-card"
      title="Stage Bars Card"
      description="A funnel as a list: one rounded pill per stage over the chart track, its width the share of the top stage, with the value and share on the right. Widths grow in on load; hover or focus a stage (arrow keys walk them) to darken its pill, fade the rest and read it in the headline."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Palette"
            options={PALETTE_NAMES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
          />
          <DemoControlGroup
            title="Stages"
            options={STAGE_COUNTS}
            value={stageCount}
            onChange={(next) => settings.set('stageCount', next)}
          />
          <DemoSwitch
            label="Icons"
            checked={showIcons}
            onCheckedChange={(next) => settings.set('showIcons', next)}
          />
          <DemoSwitch
            label="Share %"
            checked={showShare}
            onCheckedChange={(next) => settings.set('showShare', next)}
          />
          <DemoSwitch
            label="Stat tiles"
            checked={showTiles}
            onCheckedChange={(next) => settings.set('showTiles', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/stage-bars-card/'], usage, props: PROPS }}
    >
      <StageBarsCard
        stages={stages}
        delta={describeDelta(data.values[0], data.previousTop)}
        action={
          <ChartCardPeriod<Period> periods={PERIODS} value={period} onValueChange={setPeriod} />
        }
        showShare={showShare}
        showTiles={showTiles}
        className="max-w-md"
      />
    </DemoPage>
  )
}
