import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BLUEPRINT_COLORS,
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_VIEWS,
  MushroomBuddy,
  type BuddyColor,
  type BuddyExpression,
  type BuddyLook,
  type BuddyTheme,
  type BuddyView,
} from '@/components/ui/mushroom-buddy'

const LOOKS: BuddyLook[] = ['solid', 'blueprint']
const THEMES = Object.keys(BLUEPRINT_COLORS) as BuddyTheme[]

const DEFAULTS = {
  expression: 'happy' as BuddyExpression,
  color: 'amber' as BuddyColor,
  bodyColor: 'ink' as BuddyColor,
  look: 'solid' as BuddyLook,
  theme: 'blue' as BuddyTheme,
  view: 'angle' as BuddyView,
  labels: true,
  open: false,
  animated: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'expression',
    type: BUDDY_EXPRESSIONS.map((name) => `'${name}'`).join(' | '),
    default: "'happy'",
    description: 'Changes the eyes, the bill and how the whole body stands and moves.',
  },
  {
    name: 'color',
    type: 'BuddyColor',
    default: "'amber'",
    description: 'Colour of the hat and the bill: one of the 37 agent bot colours.',
  },
  {
    name: 'bodyColor',
    type: 'BuddyColor',
    default: "'ink'",
    description: 'Colour of the head and the body. Light ones get dark eyes.',
  },
  {
    name: 'look',
    type: "'solid' | 'blueprint'",
    default: "'solid'",
    description: 'The toy, or the shapes it is built from. A change sweeps across the picture.',
  },
  {
    name: 'theme',
    type: THEMES.map((name) => `'${name}'`).join(' | '),
    default: "'blue'",
    description: 'Paper and ink of the blueprint.',
  },
  {
    name: 'view',
    type: BUDDY_VIEWS.map((name) => `'${name}'`).join(' | '),
    default: "'angle'",
    description: 'Where it is seen from. The sheet shows four sides at once.',
  },
  {
    name: 'labels',
    type: 'boolean',
    default: 'true',
    description: 'Names each shape in the blueprint, where there is room.',
  },
  { name: 'open', type: 'boolean', default: 'false', description: 'Moves the shapes apart.' },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description: 'Breathing, blinking and the movement of each mood.',
  },
]

export function MushroomBuddyPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings

  return (
    <DemoPage
      eyebrow="ui / mushroom-buddy"
      title="Mushroom Buddy"
      description="A vinyl toy in a ribbed wool hat, built in three.js, with twelve moods, from happy to angry. Change the colours, drag it around, or sweep over to the blueprint to see the simple shapes it is built from."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Expression"
            options={BUDDY_EXPRESSIONS}
            value={values.expression}
            onChange={(next) => set('expression', next)}
          />
          <DemoControlGroup
            title="View"
            options={BUDDY_VIEWS}
            value={values.view}
            onChange={(next) => set('view', next)}
          />
          <DemoSwatches
            label="Hat and bill"
            colors={BUDDY_COLORS}
            value={values.color}
            onChange={(next) => set('color', next)}
          />
          <DemoSwatches
            label="Body"
            colors={BUDDY_COLORS}
            value={values.bodyColor}
            onChange={(next) => set('bodyColor', next)}
          />
          <DemoControlGroup
            title="Look"
            options={LOOKS}
            value={values.look}
            onChange={(next) => set('look', next)}
          />
          {values.look === 'blueprint' && (
            <>
              <DemoControlGroup
                title="Blueprint theme"
                options={THEMES}
                value={values.theme}
                onChange={(next) => set('theme', next)}
              />
              <DemoSwitch
                label="Name the shapes"
                checked={values.labels}
                onCheckedChange={(next) => set('labels', next)}
              />
            </>
          )}
          <DemoSwitch
            label="Take apart"
            checked={values.open}
            onCheckedChange={(next) => set('open', next)}
          />
          <DemoSwitch
            label="Animated"
            checked={values.animated}
            onCheckedChange={(next) => set('animated', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/mushroom-buddy/'],
        usage: toUsageSnippet({
          component: 'MushroomBuddy',
          from: '@/components/ui/mushroom-buddy',
          props: values,
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      <MushroomBuddy {...values} className="max-sm:aspect-[4/5]" />
    </DemoPage>
  )
}
