import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BudgetDonut, type BudgetDonutTone } from '@/components/ui/budget-donut'

const TONES: readonly BudgetDonutTone[] = ['Colour', 'Mono']
const DEFAULTS = { tone: 'Colour' as BudgetDonutTone, depth: 24, hole: 68 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'data',
    type: 'BudgetCategory[]',
    default: 'DEFAULT_BUDGET',
    description: 'The slices clockwise from the top, each a name, amount and hue.',
  },
  { name: 'title', type: 'string', default: "'Budget'", description: 'The card heading.' },
  {
    name: 'tone',
    type: "'Colour' | 'Mono'",
    default: "'Colour'",
    description: 'The category hues, or steps of the foreground ink.',
  },
  {
    name: 'defaultView',
    type: "'3D' | 'Flat'",
    default: "'3D'",
    description: 'The view it opens in. The card’s own toggle switches it after that.',
  },
  { name: 'depth', type: 'number', default: '24', description: 'Px height of the walls in 3D.' },
  {
    name: 'hole',
    type: 'number',
    default: '68',
    description: 'The hole as a percent of the outer radius.',
  },
  {
    name: 'formatValue',
    type: '(value: number) => string',
    default: 'dollars',
    description: 'How the figure in the middle is written.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function BudgetDonutPage() {
  const settings = useDemoSettings(DEFAULTS)

  const usage = toUsageSnippet({
    component: 'BudgetDonut',
    from: '@/components/ui/budget-donut',
    props: settings.values,
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / budget-donut"
      title="Budget Donut"
      description="A month's budget as a ring of soft slices. Tap one and it comes forward while the others step back, and the figure in the middle rolls to what it costs. Switch to 3D and the ring tips over onto the table, turning once as its slices rise out of it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Tone"
            options={TONES}
            value={settings.values.tone}
            onChange={(next) => settings.set('tone', next)}
          />
          <DemoSlider
            label="Depth"
            value={settings.values.depth}
            onValueChange={(next) => settings.set('depth', next)}
            min={8}
            max={40}
            step={2}
            unit="px"
          />
          <DemoSlider
            label="Hole"
            value={settings.values.hole}
            onValueChange={(next) => settings.set('hole', next)}
            min={40}
            max={80}
            step={2}
            unit="%"
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/budget-donut/'], usage, props: PROPS }}
    >
      <BudgetDonut {...settings.values} />
    </DemoPage>
  )
}
