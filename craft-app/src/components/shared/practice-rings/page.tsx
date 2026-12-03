import { DemoControlGroup, DemoSettings, DemoSlider, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  PRACTICE_RINGS_COLORS,
  PRACTICE_RINGS_COLOR_IDS,
  PracticeRings,
  type PracticeRingsColor,
} from '@/components/ui/practice-rings'

const DAYS = 56

// A small seeded generator so the rings look the same on every load.
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/** Eight weeks of example minutes ending today: most days near the goal, some rest days. */
function makeMinutes(): Record<string, number> {
  const rand = seeded(7)
  const now = new Date()
  const minutes: Record<string, number> = {}
  for (let back = 0; back < DAYS; back++) {
    const day = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - back))
    const roll = rand()
    minutes[day.toISOString().slice(0, 10)] = roll < 0.2 ? 0 : Math.round(roll * 14)
  }
  return minutes
}

const MINUTES = makeMinutes()

const DEFAULTS: { color: PracticeRingsColor; goal: number; pageSize: number } = {
  color: 'blue',
  goal: 10,
  pageSize: 7,
}

const PROPS: DemoPropDoc[] = [
  { name: 'minutesByDate', type: 'Record<string, number>', description: 'Minutes per local date `YYYY-MM-DD`. Missing days are 0.' },
  { name: 'goalMinutes', type: 'number', description: 'Daily goal; a ring is full at the goal.' },
  { name: 'today', type: 'string', default: 'local today', description: 'Last day of the first page.' },
  { name: 'color', type: 'PracticeRingsColor', default: "'blue'", description: 'One of the 11 palette colours.' },
  { name: 'pageSize', type: 'number', default: '7', description: 'Days per page.' },
  { name: 'maxPages', type: 'number', default: '8', description: 'How many pages back the arrows go.' },
  { name: 'title', type: 'string', default: "'Practice time'", description: 'Heading and accessible name.' },
  { name: 'onPageChange', type: '(page: number) => void', description: 'Page index; 0 ends on today.' },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function PracticeRingsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color, goal, pageSize } = settings.values

  const usage = toUsageSnippet({
    component: 'PracticeRings',
    from: '@/components/ui/practice-rings',
    props: {
      minutesByDate: { expression: 'minutesByDate' },
      goalMinutes: goal,
      color,
      pageSize,
    },
    defaults: { color: 'blue', pageSize: 7 },
  })

  return (
    <DemoPage
      eyebrow="ui / practice-rings"
      title="Practice Rings"
      description="Each day is a ring that fills toward a daily goal, today at the right. The rings fill one after another on load; the arrows page back through earlier weeks."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Colour"
            options={PRACTICE_RINGS_COLOR_IDS}
            value={color}
            onChange={(next) => settings.set('color', next)}
            format={(id) => PRACTICE_RINGS_COLORS[id].label}
          />
          <DemoSlider label="Daily goal" value={goal} min={5} max={30} step={5} unit=" min" onValueChange={(next) => settings.set('goal', next)} />
          <DemoSlider label="Days per page" value={pageSize} min={5} max={7} step={1} onValueChange={(next) => settings.set('pageSize', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/practice-rings/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="w-full max-w-[28rem]">
        <PracticeRings
          // Remount on a new colour or goal so the fill-in animation plays again.
          key={`${color}:${goal}:${pageSize}`}
          minutesByDate={MINUTES}
          goalMinutes={goal}
          color={color}
          pageSize={pageSize}
        />
      </div>
    </DemoPage>
  )
}
