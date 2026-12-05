import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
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

// Exercise is already past its goal, so the overlap and its shadowed end cap show from the start
const ALL_RINGS: ActivityRing[] = [
  {
    id: 'move',
    label: 'Move',
    value: 420,
    goal: 500,
    unit: 'kcal',
    color: ACTIVITY_RING_COLORS.move,
  },
  {
    id: 'exercise',
    label: 'Exercise',
    value: 41,
    goal: 30,
    unit: 'min',
    color: ACTIVITY_RING_COLORS.exercise,
  },
  { id: 'stand', label: 'Stand', value: 9, goal: 12, unit: 'h', color: ACTIVITY_RING_COLORS.stand },
  {
    id: 'steps',
    label: 'Steps',
    value: 7400,
    goal: 10000,
    unit: 'steps',
    color: 'lavender',
  },
]

const RING_COUNTS = [1, 2, 3, 4] as const

const DEFAULTS = {
  ringCount: 3 as (typeof RING_COUNTS)[number],
  goalScale: 100,
  showTiles: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'rings',
    type: '{ id, label, value, goal, unit, color }[]',
    default: 'Move, Exercise, Stand',
    description:
      'Outermost first. Each ring closes at its goal and keeps going past the top in a deeper shade. `color` is a palette key (`ChartColor`); the track is that colour at 18%.',
  },
  {
    name: 'title',
    type: 'string',
    default: "'Activity'",
    description: 'Headline label when no ring is focused.',
  },
  {
    name: 'day',
    type: '{ label: string }',
    description:
      'The day the rings describe, shown under the headline. Drive it from a `MostActiveDaysCard`.',
  },
  {
    name: 'showTiles',
    type: 'boolean',
    default: 'true',
    description: 'One stat tile per ring. Without tiles, each ring is its own tab stop.',
  },
  { name: 'action', type: 'ReactNode', description: 'Top-right slot of the header.' },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the card. Other section props are spread.',
  },
]

export function ActivityRingsCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { ringCount, goalScale, showTiles } = settings.values

  const rings = ALL_RINGS.slice(0, ringCount).map((ring) => ({
    ...ring,
    goal: Math.round((ring.goal * goalScale) / 100),
  }))

  const usage = toUsageSnippet({
    component: 'ActivityRingsCard',
    from: '@/components/ui/activity-rings-card',
    props: { rings: { expression: 'rings' }, day: { expression: "{ label: 'Today' }" }, showTiles },
    defaults: { showTiles: true },
  })

  return (
    <DemoPage
      eyebrow="ui / activity-rings-card"
      title="Activity Rings Card"
      description="Apple-Watch-style goal rings in a dashboard card. Each ring draws itself in on load, one after another, and keeps running past the top once its goal is beaten, with a deeper overlap and a shadowed end cap. Hover, focus or tap a ring or its tile to bring it forward and read it in the headline."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Rings"
            options={RING_COUNTS}
            value={ringCount}
            onChange={(next) => settings.set('ringCount', next)}
          />
          <DemoSlider
            label="Goals"
            value={goalScale}
            onValueChange={(next) => settings.set('goalScale', next)}
            min={40}
            max={160}
            step={10}
            unit="%"
          />
          <DemoSwitch
            label="Stat tiles"
            checked={showTiles}
            onCheckedChange={(next) => settings.set('showTiles', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/activity-rings-card/'], usage, props: PROPS }}
    >
      <ActivityRingsCard
        rings={rings}
        day={{ label: 'Today' }}
        showTiles={showTiles}
        className="max-w-sm"
      />
    </DemoPage>
  )
}
