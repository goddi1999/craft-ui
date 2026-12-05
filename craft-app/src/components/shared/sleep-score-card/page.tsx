import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import type { ChartColor } from '@/components/ui/chart-card'
import { SleepScoreCard, type SleepMetric, type SleepWeek } from '@/components/ui/sleep-score-card'

type Night = {
  duration: string
  durationScore: number
  bedtime: string
  bedtimeScore: number
  wakes: string
  wakesScore: number
  deep: string
  deepRatio: number
}

// four weeks of averaged nights, oldest first; the last is the reference week (98)
const NIGHTS: { start: string; night: Night }[] = [
  {
    start: '2026-06-08',
    night: {
      duration: '6h 05m',
      durationScore: 31,
      bedtime: '55m later',
      bedtimeScore: 14,
      wakes: '4 wake ups',
      wakesScore: 9,
      deep: '58m',
      deepRatio: 0.55,
    },
  },
  {
    start: '2026-06-15',
    night: {
      duration: '6h 50m',
      durationScore: 40,
      bedtime: '25m later',
      bedtimeScore: 22,
      wakes: '2 wake ups',
      wakesScore: 14,
      deep: '1h 12m',
      deepRatio: 0.7,
    },
  },
  {
    start: '2026-06-22',
    night: {
      duration: '7h 20m',
      durationScore: 45,
      bedtime: 'On time',
      bedtimeScore: 26,
      wakes: '1 wake up',
      wakesScore: 17,
      deep: '1h 31m',
      deepRatio: 0.85,
    },
  },
  {
    start: '2026-06-29',
    night: {
      duration: '7h 50m',
      durationScore: 49,
      bedtime: '20m earlier',
      bedtimeScore: 29,
      wakes: '5m wake up',
      wakesScore: 20,
      deep: '1h 44m',
      deepRatio: 0.95,
    },
  },
]

const PALETTES = {
  default: ['lavender', 'pink', 'blue', 'mint'],
  cool: ['blue', 'mint', 'purple', 'turquoise'],
  warm: ['amber', 'orange', 'red', 'pink'],
} satisfies Record<string, ChartColor[]>
type Palette = keyof typeof PALETTES
const PALETTE_NAMES = Object.keys(PALETTES) as Palette[]

const METRIC_COUNTS = [3, 4] as const

const DEFAULTS = {
  palette: 'default' as Palette,
  metricCount: 3 as (typeof METRIC_COUNTS)[number],
}

// with four metrics the maxes are re-split so they still add up to 100
const toMetrics = (night: Night, count: 3 | 4): SleepMetric[] => {
  const scale = count === 4 ? { duration: 40, bedtime: 25, wakes: 15 } : null
  const metrics: SleepMetric[] = [
    {
      label: 'Duration',
      detail: night.duration,
      max: scale?.duration ?? 50,
      score: scale ? Math.round((night.durationScore / 50) * 40) : night.durationScore,
    },
    {
      label: 'Bedtime',
      detail: night.bedtime,
      max: scale?.bedtime ?? 30,
      score: scale ? Math.round((night.bedtimeScore / 30) * 25) : night.bedtimeScore,
    },
    {
      label: 'Interruptions',
      detail: night.wakes,
      max: scale?.wakes ?? 20,
      score: scale ? Math.round((night.wakesScore / 20) * 15) : night.wakesScore,
    },
  ]
  if (count === 4) {
    metrics.push({
      label: 'Deep sleep',
      detail: night.deep,
      max: 20,
      score: Math.round(night.deepRatio * 20),
    })
  }
  return metrics
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'weeks',
    type: '{ start: Date | string; metrics: SleepMetric[] }[]',
    description:
      'Oldest first. Each metric is `{ label, detail, score, max, color? }`; its arc is sized by `max` and filled by `score`.',
  },
  {
    name: 'weekIndex',
    type: 'number',
    description: 'The shown week, controlled. Pair with `onWeekIndexChange`.',
  },
  {
    name: 'defaultWeekIndex',
    type: 'number',
    default: 'weeks.length - 1',
    description: 'The first shown week when uncontrolled.',
  },
  {
    name: 'onWeekIndexChange',
    type: '(index: number) => void',
    description: 'Called by the ‹ › week switcher.',
  },
  { name: 'title', type: 'string', default: "'Sleep score'", description: 'Card label.' },
  {
    name: 'rate',
    type: '(percent: number) => string',
    default: 'Excellent ≥ 85 · Good ≥ 70 · Fair ≥ 50 · Poor',
    description: 'The word headline from the score as a percent of the total max.',
  },
  {
    name: 'locale',
    type: 'string',
    default: "'en-GB'",
    description: 'Formats the week range.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the card. Other section props are spread.',
  },
]

export function SleepScoreCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { palette, metricCount } = settings.values

  const weeks: SleepWeek[] = NIGHTS.map(({ start, night }) => ({
    start,
    metrics: toMetrics(night, metricCount).map((metric, index) => ({
      ...metric,
      color: palette === 'default' ? undefined : PALETTES[palette][index],
    })),
  }))

  const usage = toUsageSnippet({
    component: 'SleepScoreCard',
    from: '@/components/ui/sleep-score-card',
    props: { weeks: { expression: 'weeks' } },
  })

  return (
    <DemoPage
      eyebrow="ui / sleep-score-card"
      title="Sleep Score Card"
      description="A sleep score as a segmented ring: one arc per metric, sized by what it can add to the score and filled by what it scored, drawn in on load with the total counting up in the centre. Hover or focus a row or arc to focus that metric; page through weeks with the switcher."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Palette"
            options={PALETTE_NAMES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
          />
          <DemoControlGroup
            title="Metrics"
            options={METRIC_COUNTS}
            value={metricCount}
            onChange={(next) => settings.set('metricCount', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/sleep-score-card/'], usage, props: PROPS }}
    >
      <SleepScoreCard key={metricCount} weeks={weeks} className="max-w-sm" />
    </DemoPage>
  )
}
