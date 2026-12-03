import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  DAY_RINGS_COLORS,
  DayRings,
  type DayRingsColor,
  type DayRingsEntry,
} from '@/components/ui/day-rings'

const DEFAULTS = {
  color: 'blue' as DayRingsColor,
  goal: 10,
  today: 8,
  history: 28,
  pageSize: 7,
}

// share of the goal per past day, yesterday first; repeats for longer histories
const PAST = [1, 0, 0, 0, 0, 0, 0.6, 1.2, 0, 0.8, 1, 0.3, 0, 1, 0.5, 0, 1.4, 0.7, 0, 1]

const PROPS: DemoPropDoc[] = [
  {
    name: 'days',
    type: '{ date: Date | string; value: number }[]',
    description: 'One entry per day, oldest first; the last entry is today. Strings are local YYYY-MM-DD.',
  },
  { name: 'goal', type: 'number', description: 'Daily target; a ring closes when the day reaches it.' },
  { name: 'title', type: 'string', default: "'Practice time'", description: 'Heading at the top left.' },
  { name: 'unit', type: 'string', default: "'min'", description: 'Unit after the numbers in the summary.' },
  {
    name: 'pageSize',
    type: 'number',
    default: '7',
    description: 'Days per page; the chevrons page back through earlier days.',
  },
  {
    name: 'color',
    type: DAY_RINGS_COLORS.map((name) => `'${name}'`).join(' | '),
    default: "'blue'",
    description: 'Theme accent token (`--oklch-*`) for the rings. Black follows the foreground.',
  },
  { name: 'locale', type: 'string', description: 'Locale for weekday and date labels; the browser’s by default.' },
  { name: 'className', type: 'string', description: 'Merged onto the card.' },
]

function buildDays(end: Date, history: number, goal: number, today: number): DayRingsEntry[] {
  return Array.from({ length: history }, (_, index) => {
    const back = history - 1 - index
    const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - back)
    const value = back === 0 ? today : Math.round(PAST[(back - 1) % PAST.length] * goal)
    return { date, value }
  })
}

export function DayRingsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color, goal, today, history, pageSize } = settings.values
  const [end] = useState(() => new Date())
  const [replay, setReplay] = useState(0)
  const days = buildDays(end, history, goal, today)

  const usage = toUsageSnippet({
    component: 'DayRings',
    from: '@/components/ui/day-rings',
    props: { days: { expression: 'practiceByDay' }, goal, pageSize, color },
    defaults: { pageSize: 7, color: 'blue' },
  })

  return (
    <DemoPage
      eyebrow="ui / day-rings"
      title="Day Rings"
      description="Daily progress toward a goal as a row of rings, today last. Each ring draws its share of the goal on load, a closed ring means the goal was met, and the chevrons page back through earlier weeks."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Colour"
            options={DAY_RINGS_COLORS}
            value={color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoSlider
            label="Goal"
            value={goal}
            min={5}
            max={60}
            step={5}
            unit=" min"
            onValueChange={(next) => settings.set('goal', next)}
          />
          <DemoSlider
            label="Today"
            value={today}
            min={0}
            max={60}
            unit=" min"
            onValueChange={(next) => settings.set('today', next)}
          />
          <DemoSlider
            label="History"
            value={history}
            min={3}
            max={56}
            unit=" days"
            onValueChange={(next) => settings.set('history', next)}
          />
          <DemoSlider
            label="Per page"
            value={pageSize}
            min={3}
            max={7}
            unit=" days"
            onValueChange={(next) => settings.set('pageSize', next)}
          />
          <DemoAction onClick={() => setReplay((count) => count + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/day-rings/'], usage, props: PROPS }}
    >
      <div className="flex w-full justify-center py-6">
        <DayRings
          key={replay}
          days={days}
          goal={goal}
          pageSize={pageSize}
          color={color}
        />
      </div>
    </DemoPage>
  )
}
