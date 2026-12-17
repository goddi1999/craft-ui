import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BLUEPRINT_COLORS,
  CLAUDE_COLORS,
  CLAUDE_EXPRESSIONS,
  CLAUDE_EYE_COLORS,
  CLAUDE_VIEWS,
  CLAUDE_WALKS,
  ClaudeBuddy,
  type ClaudeColor,
  type ClaudeExpression,
  type ClaudeEyeColor,
  type ClaudeLook,
  type ClaudeTheme,
  type ClaudeView,
  type ClaudeWalk,
} from '@/components/ui/claude-buddy'

const LOOKS: ClaudeLook[] = ['solid', 'blueprint']
const THEMES = Object.keys(BLUEPRINT_COLORS) as ClaudeTheme[]

const DEFAULTS = {
  expression: 'neutral' as ClaudeExpression,
  walk: 'none' as ClaudeWalk,
  pace: 1,
  color: 'claude' as ClaudeColor,
  eyeColor: 'auto' as ClaudeEyeColor,
  look: 'solid' as ClaudeLook,
  theme: 'blue' as ClaudeTheme,
  view: 'angle' as ClaudeView,
  labels: true,
  open: false,
  animated: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'expression',
    type: CLAUDE_EXPRESSIONS.map((name) => `'${name}'`).join(' | '),
    default: "'neutral'",
    description: 'Changes the eyes and how the whole body stands and moves.',
  },
  {
    name: 'walk',
    type: CLAUDE_WALKS.map((name) => `'${name}'`).join(' | '),
    default: "'none'",
    description:
      'Walks or runs on the spot: strut and stroll are walks, run, cheer and chase are runs. The face stays that of the expression.',
  },
  {
    name: 'pace',
    type: 'number',
    default: '1',
    description: 'How fast it walks: 1 as drawn, 2 twice as fast.',
  },
  {
    name: 'color',
    type: 'ClaudeColor',
    default: "'claude'",
    description: 'Colour of the body: his own, one of 18 skin colours or one of 37 others.',
  },
  {
    name: 'eyeColor',
    type: CLAUDE_EYE_COLORS.map((name) => `'${name}'`).join(' | '),
    default: "'auto'",
    description: 'Matt eyes. Auto is black on a light body and white on a dark one.',
  },
  {
    name: 'look',
    type: "'solid' | 'blueprint'",
    default: "'solid'",
    description: 'The figure, or the shapes it is built from. A change sweeps across the picture.',
  },
  {
    name: 'theme',
    type: THEMES.map((name) => `'${name}'`).join(' | '),
    default: "'blue'",
    description: 'Paper and ink of the blueprint.',
  },
  {
    name: 'view',
    type: CLAUDE_VIEWS.map((name) => `'${name}'`).join(' | '),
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
    description: 'Breathing, blinking, walking and the movement of each mood.',
  },
]

export function ClaudeBuddyPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings

  return (
    <DemoPage
      eyebrow="ui / claude-buddy"
      title="Claude Buddy"
      description="The Claude icon as a 3D block figure, built in three.js, with thirteen moods and five walks on the spot. Change his colour, drag him around, or sweep over to the blueprint to see the simple shapes he is built from."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Expression"
            options={CLAUDE_EXPRESSIONS}
            value={values.expression}
            onChange={(next) => set('expression', next)}
          />
          <DemoControlGroup
            title="Walk"
            options={CLAUDE_WALKS}
            value={values.walk}
            onChange={(next) => set('walk', next)}
          />
          {values.walk !== 'none' && (
            <DemoSlider
              label="Pace"
              value={values.pace}
              onValueChange={(next) => set('pace', next)}
              min={0.25}
              max={2}
              step={0.05}
              unit="×"
            />
          )}
          <DemoControlGroup
            title="View"
            options={CLAUDE_VIEWS}
            value={values.view}
            onChange={(next) => set('view', next)}
          />
          <DemoSwatches
            label="Colour"
            colors={CLAUDE_COLORS}
            separatorBefore="ink"
            value={values.color}
            onChange={(next) => set('color', next)}
          />
          <DemoControlGroup
            title="Eyes"
            options={CLAUDE_EYE_COLORS}
            value={values.eyeColor}
            onChange={(next) => set('eyeColor', next)}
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
        paths: ['src/components/ui/claude-buddy/'],
        usage: toUsageSnippet({
          component: 'ClaudeBuddy',
          from: '@/components/ui/claude-buddy',
          props: values,
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      <ClaudeBuddy {...values} className="max-sm:aspect-[4/5]" />
    </DemoPage>
  )
}
