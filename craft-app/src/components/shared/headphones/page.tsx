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
  HEADPHONE_COLORS,
  HEADPHONE_LOOKS,
  HEADPHONE_STATES,
  HEADPHONE_VIEWS,
  Headphones,
  type HeadphoneColor,
  type HeadphoneLook,
  type HeadphoneState,
  type HeadphoneView,
} from '@/components/ui/headphones'

const COLORS = Object.keys(HEADPHONE_COLORS) as HeadphoneColor[]
const SWATCHES = Object.fromEntries(
  COLORS.map((name) => [name, HEADPHONE_COLORS[name].shell]),
) as Record<HeadphoneColor, string>

const STATE_NAMES: Record<HeadphoneState, string> = {
  whole: 'Worn',
  flat: 'Fold flat',
  apart: 'Take apart',
  playing: 'Play a beat',
}
const LOOK_NAMES: Record<HeadphoneLook, string> = {
  colour: 'Colour',
  clay: 'Clay',
  wire: 'Mesh',
  split: 'All three',
}
const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

const DEFAULTS = {
  color: 'coral' as HeadphoneColor,
  view: 'angle' as HeadphoneView,
  look: 'colour' as HeadphoneLook,
  state: 'whole' as HeadphoneState,
  spin: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'color',
    type: union(COLORS),
    default: "'coral'",
    description:
      'The finish: shell, cup plate, cushions, metal and speaker cloth are matched per colour in `HEADPHONE_COLORS`. A change blends over.',
  },
  {
    name: 'view',
    type: union(HEADPHONE_VIEWS),
    default: "'angle'",
    description:
      'Where it is seen from. The camera turns there the short way. `sheet` draws front, side, back and three quarters in one canvas, as on a model sheet.',
  },
  {
    name: 'look',
    type: union(HEADPHONE_LOOKS),
    default: "'colour'",
    description:
      'Painted, plain clay, or the clay with its quad mesh drawn on. `split` cuts one picture into the three.',
  },
  {
    name: 'state',
    type: union(HEADPHONE_STATES),
    default: "'whole'",
    description:
      'A change plays the way there: flat swivels the cups on their stems, apart pulls every part off along its axis, playing nods to a four-beat bar. Back to whole undoes it.',
  },
  {
    name: 'spin',
    type: 'boolean',
    default: 'false',
    description: 'Turns slowly by itself until it is dragged.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description: 'Off, changes happen at once and nothing moves. Reduced motion does the same.',
  },
]

export function HeadphonesPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color, view, look, state, spin } = settings.values

  const usage = toUsageSnippet({
    component: 'Headphones',
    from: '@/components/ui/headphones',
    props: { color, view, look, state, spin },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / headphones"
      title="Headphones"
      description="Over-ear headphones built in three.js from a handful of swept and turned shapes, with no model file. Choose a finish, look at them from the front, side or back, or put all views on one sheet. Show them painted, as clay or with their mesh, or all three in one picture. Fold the cups flat, pull every part off, or let them nod to a beat. Drag to turn them."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Colour"
            colors={SWATCHES}
            value={color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoControlGroup
            title="View"
            options={HEADPHONE_VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Look"
            options={HEADPHONE_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
            format={(option) => LOOK_NAMES[option]}
          />
          <DemoControlGroup
            title="Animation"
            options={HEADPHONE_STATES}
            value={state}
            onChange={(next) => settings.set('state', next)}
            format={(option) => STATE_NAMES[option]}
          />
          <DemoSwitch
            label="Turn by itself"
            checked={spin}
            onCheckedChange={(next) => settings.set('spin', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/headphones/',
          'src/components/ui/model-stage/',
          'src/lib/colors.ts',
        ],
        usage,
        props: PROPS,
      }}
    >
      <Headphones
        color={color}
        view={view}
        look={look}
        state={state}
        spin={spin}
        className="max-w-xl rounded-3xl"
      />
    </DemoPage>
  )
}
