import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  ACTIVITY_RING_COLORS,
  ActivityRingsCard,
  type ActivityRing,
} from '@/components/ui/activity-rings-card'
import { ChartCardPeriod, type ChartColor } from '@/components/ui/chart-card'
import { MostActiveDaysCard, type ActiveDay } from '@/components/ui/most-active-days-card'

const PERIODS = ['This week', 'Last week', '4 weeks ago'] as const
type Period = (typeof PERIODS)[number]

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// [move kcal, exercise min, stand h] per day, Monday first
type DayActivity = readonly [number, number, number]

const WEEKS: Record<Period, { start: string; days: DayActivity[] }> = {
  'This week': {
    start: '2026-11-30',
    days: [
      [520, 34, 11],
      [610, 48, 12],
      [380, 22, 9],
      [702, 61, 13],
      [455, 28, 10],
      [820, 74, 9],
      [290, 15, 7],
    ],
  },
  'Last week': {
    start: '2026-11-23',
    days: [
      [410, 25, 10],
      [560, 40, 12],
      [630, 52, 11],
      [350, 18, 8],
      [590, 45, 12],
      [480, 33, 9],
      [720, 66, 10],
    ],
  },
  '4 weeks ago': {
    start: '2026-11-02',
    days: [
      [300, 18, 8],
      [440, 30, 10],
      [505, 36, 11],
      [620, 55, 12],
      [280, 12, 7],
      [540, 42, 10],
      [390, 26, 9],
    ],
  },
}

const GOALS = { move: 500, exercise: 30, stand: 12 }
const HIGHLIGHT_COUNTS = [0, 1, 2, 3] as const
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

const toDays = (period: Period): ActiveDay[] => {
  const [year, month, day] = WEEKS[period].start.split('-').map(Number)
  return WEEKS[period].days.map(([move], index) => {
    const date = new Date(year, month - 1, day + index)
    return {
      id: `${period}-${index}`,
      label: WEEKDAYS[index].slice(0, 3),
      fullLabel: `${WEEKDAYS[index]}, ${shortDate.format(date)}`,
      value: move,
    }
  })
}

const toRings = (period: Period, index: number): ActivityRing[] => {
  const [move, exercise, stand] = WEEKS[period].days[index]
  return [
    {
      id: 'move',
      label: 'Move',
      value: move,
      goal: GOALS.move,
      unit: 'kcal',
      color: ACTIVITY_RING_COLORS.move,
    },
    {
      id: 'exercise',
      label: 'Exercise',
      value: exercise,
      goal: GOALS.exercise,
      unit: 'min',
      color: ACTIVITY_RING_COLORS.exercise,
    },
    {
      id: 'stand',
      label: 'Stand',
      value: stand,
      goal: GOALS.stand,
      unit: 'h',
      color: ACTIVITY_RING_COLORS.stand,
    },
  ]
}

/** The busiest day of a period, selected whenever the period changes. */
const peakId = (days: ActiveDay[]) =>
  days.reduce((best, day) => (day.value > best.value ? day : best)).id

const ACCENT_NAMES: readonly ChartColor[] = [
  'pink',
  'lime',
  'blue',
  'lavender',
  'amber',
  'mint',
  'orange',
  'purple',
  'turquoise',
]

const DEFAULTS = {
  accent: 'pink' as ChartColor,
  highlightCount: 3 as (typeof HIGHLIGHT_COUNTS)[number],
  showRings: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'days',
    type: '{ id, label, fullLabel?, value }[]',
    description:
      'Oldest first. `label` sits under the bar, `fullLabel` in the headline. A new set of ids grows the bars in again.',
  },
  {
    name: 'title',
    type: 'string',
    default: "'Most active days'",
    description: 'Headline label when no bar is hovered; the headline shows the total.',
  },
  {
    name: 'highlightCount',
    type: 'number',
    default: '3',
    description: 'How many of the busiest days get the accent and a crown or flame.',
  },
  {
    name: 'format',
    type: '(value: number) => string',
    default: 'toLocaleString',
    description: 'Formats values in the headline and labels.',
  },
  {
    name: 'selectedDay',
    type: 'string | null',
    description: 'Controlled selected day id; the bar gets an outline.',
  },
  {
    name: 'defaultSelectedDay',
    type: 'string | null',
    default: 'null',
    description: 'Initial selection when uncontrolled.',
  },
  {
    name: 'onSelectedDayChange',
    type: '(id: string) => void',
    description: 'Click, Enter or Space on a bar. Arrow keys, Home and End move between bars.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'pink'",
    description: 'Palette key; quieter days mix it into the track by value.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot, e.g. a `ChartCardPeriod`.' },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the card. Other section props are spread.',
  },
]

export function MostActiveDaysCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, highlightCount, showRings } = settings.values
  const [period, setPeriod] = useState<Period>('This week')
  const [selectedDay, setSelectedDay] = useState(() => peakId(toDays('This week')))

  const days = toDays(period)
  const selectedIndex = days.findIndex((day) => day.id === selectedDay)
  const selected = days[selectedIndex]

  const handlePeriodChange = (next: Period) => {
    setPeriod(next)
    setSelectedDay(peakId(toDays(next)))
  }

  const usage = toUsageSnippet({
    component: 'MostActiveDaysCard',
    from: '@/components/ui/most-active-days-card',
    props: {
      days: { expression: 'days' },
      highlightCount,
      accent,
      format: { expression: '(kcal) => `${Math.round(kcal)} kcal`' },
      selectedDay: { expression: 'selectedDay' },
      onSelectedDayChange: { expression: 'setSelectedDay' },
    },
    defaults: { highlightCount: 3, accent: 'pink' },
  })

  return (
    <DemoPage
      eyebrow="ui / most-active-days-card"
      title="Most Active Days Card"
      description="A week of activity as rounded bars rising from the baseline, the busiest days marked in the accent. Hover or focus a bar to read that day in the headline, and click it (or press Enter) to select it: here the selected day drives the activity rings beside it. Arrow keys move between days."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={ACCENT_NAMES}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoControlGroup
            title="Highlighted days"
            options={HIGHLIGHT_COUNTS}
            value={highlightCount}
            onChange={(next) => settings.set('highlightCount', next)}
          />
          <DemoSwitch
            label="Paired activity rings"
            checked={showRings}
            onCheckedChange={(next) => settings.set('showRings', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/most-active-days-card/',
          'src/components/ui/activity-rings-card/',
        ],
        usage,
        props: PROPS,
      }}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-stretch gap-4 md:flex-row md:items-start">
        <MostActiveDaysCard
          days={days}
          highlightCount={highlightCount}
          accent={accent}
          format={(kcal) => `${Math.round(kcal).toLocaleString()} kcal`}
          selectedDay={selectedDay}
          onSelectedDayChange={setSelectedDay}
          action={
            <ChartCardPeriod periods={PERIODS} value={period} onValueChange={handlePeriodChange} />
          }
          className="md:flex-[1.25]"
        />
        {showRings && selected && (
          <ActivityRingsCard
            rings={toRings(period, selectedIndex)}
            day={{ label: selected.fullLabel ?? selected.label }}
            className="md:flex-1"
          />
        )}
      </div>
    </DemoPage>
  )
}
