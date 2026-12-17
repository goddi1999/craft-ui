import { BuddyPresetPicker } from '@/components/shared/buddy-avatar'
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
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_EYE_COLORS,
  BUDDY_SKINS,
  BUDDY_VIEWS,
  BUDDY_WALKS,
  MushroomBuddy,
  type BuddyColor,
  type BuddyExpression,
  type BuddyEyeColor,
  type BuddyLook,
  type BuddySkin,
  type BuddyTheme,
  type BuddyView,
  type BuddyWalk,
} from '@/components/ui/mushroom-buddy'

const LOOKS: BuddyLook[] = ['solid', 'blueprint']
const THEMES = Object.keys(BLUEPRINT_COLORS) as BuddyTheme[]

const DEFAULTS = {
  expression: 'happy' as BuddyExpression,
  walk: 'none' as BuddyWalk,
  pace: 1,
  color: 'amber' as BuddyColor,
  skin: 'ink' as BuddySkin,
  eyeColor: 'auto' as BuddyEyeColor,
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
    description:
      'Changes the eyes, the bill and how the whole body stands and moves. Laughing throws tears, sleep and a yawn let Zs go, and a teary one wells up.',
  },
  {
    name: 'walk',
    type: BUDDY_WALKS.map((name) => `'${name}'`).join(' | '),
    default: "'none'",
    description:
      'Walks or runs on the spot, or rests: strut and stroll are walks, run, cheer and chase are runs, sit and lie are ways of resting. The face stays that of the expression.',
  },
  {
    name: 'pace',
    type: 'number',
    default: '1',
    description: 'How fast it walks or stirs: 1 as drawn, 2 twice as fast.',
  },
  {
    name: 'color',
    type: 'BuddyColor',
    default: "'amber'",
    description: 'Colour of the hat and the bill: one of the 37 agent bot colours.',
  },
  {
    name: 'skin',
    type: 'BuddySkin',
    default: "'ink'",
    description: 'Colour of the head and the body: one of the 18 skin colours or the 37 others.',
  },
  {
    name: 'eyeColor',
    type: BUDDY_EYE_COLORS.map((name) => `'${name}'`).join(' | '),
    default: "'auto'",
    description: 'Matt eyes. Auto is black on a light body and white on a dark one.',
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
    description: 'Breathing, blinking, walking and the movement of each mood.',
  },
]

export function MushroomBuddyPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings

  const handlePick = ({
    color,
    skin,
    expression,
  }: Pick<typeof DEFAULTS, 'color' | 'skin' | 'expression'>) => {
    set('color', color)
    set('skin', skin)
    set('expression', expression)
    set('eyeColor', 'auto')
  }

  return (
    <DemoPage
      eyebrow="ui / mushroom-buddy"
      title="Mushroom Buddy"
      description="A vinyl toy in a ribbed wool hat, built in three.js, with sixteen moods, from happy to asleep, five walks on the spot, and a way to sit and to lie down. Change the colours, drag it around, or sweep over to the blueprint to see the simple shapes it is built from."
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
            title="Walk or rest"
            options={BUDDY_WALKS}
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
            label="Skin"
            colors={BUDDY_SKINS}
            separatorBefore="ink"
            value={values.skin}
            onChange={(next) => set('skin', next)}
          />
          <DemoControlGroup
            title="Eyes"
            options={BUDDY_EYE_COLORS}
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
      <div className="w-full">
        <MushroomBuddy {...values} className="max-sm:aspect-[4/5]" />
        <div className="p-4">
          <BuddyPresetPicker look={values} onPick={handlePick} />
        </div>
      </div>
    </DemoPage>
  )
}
