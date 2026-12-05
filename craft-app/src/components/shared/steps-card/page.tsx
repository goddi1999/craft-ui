import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import type { ChartColor } from '@/components/ui/chart-card'
import { StepsCard, type StepsWeek } from '@/components/ui/steps-card'

// four Monday-first weeks; the last one is the reference week (31,600 steps)
const WEEKS: StepsWeek[] = [
  { start: '2026-06-08', days: [6120, 8840, 7310, 4980, 9620, 11240, 3870] },
  { start: '2026-06-15', days: [7450, 5230, 9980, 8120, 6640, 12880, 5410] },
  { start: '2026-06-22', days: [4210, 6930, 3380, 7720, 10150, 8460, 9060] },
  { start: '2026-06-29', days: [5200, 2100, 1800, 6000, 6800, 5100, 4600] },
]

const ACCENTS: readonly ChartColor[] = ['mint', 'lime', 'blue', 'lavender', 'orange', 'pink']

const DEFAULTS = {
  accent: 'mint' as ChartColor,
  showGoal: false,
  goal: 6000,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'weeks',
    type: '{ start: Date | string; days: number[] }[]',
    description:
      'Oldest first, seven daily counts each starting on `start` (an ISO date like `2026-06-29` is read as a local date).',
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
  { name: 'accent', type: 'ChartColor', default: "'mint'", description: 'Bar colour.' },
  { name: 'title', type: 'string', default: "'Steps'", description: 'Headline label.' },
  { name: 'goal', type: 'number', description: 'Daily goal, drawn as a dashed line.' },
  {
    name: 'max',
    type: 'number',
    default: 'highest day × 1.08',
    description: 'Top of the bar scale; shared by every week so heights compare.',
  },
  {
    name: 'locale',
    type: 'string',
    default: "'en-GB'",
    description: 'Day names, the week range and number formatting.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the card. Other section props are spread.',
  },
]

export function StepsCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, showGoal, goal } = settings.values

  const usage = toUsageSnippet({
    component: 'StepsCard',
    from: '@/components/ui/steps-card',
    props: { weeks: { expression: 'weeks' }, accent, goal: showGoal ? goal : undefined },
    defaults: { accent: 'mint' },
  })

  return (
    <DemoPage
      eyebrow="ui / steps-card"
      title="Steps Card"
      description="Weekly steps: seven tall bars, each over its own rounded track, with a count-up total and a week switcher. Bars grow from the bottom on load and re-flow when the week changes; hover or focus a day (arrow keys walk them) to outline its bar and read it in the headline."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={ACCENTS}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSwitch
            label="Goal line"
            checked={showGoal}
            onCheckedChange={(next) => settings.set('showGoal', next)}
          />
          {showGoal ? (
            <DemoSlider
              label="Goal"
              value={goal}
              onValueChange={(next) => settings.set('goal', next)}
              min={2000}
              max={12000}
              step={500}
            />
          ) : null}
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/steps-card/'], usage, props: PROPS }}
    >
      <StepsCard
        weeks={WEEKS}
        accent={accent}
        goal={showGoal ? goal : undefined}
        className="max-w-md"
      />
    </DemoPage>
  )
}
