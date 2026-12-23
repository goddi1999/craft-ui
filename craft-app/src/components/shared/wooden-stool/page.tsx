import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  STOOL_BLUEPRINTS,
  STOOL_LOOKS,
  STOOL_SHAPES,
  STOOL_STATES,
  STOOL_WOODS,
  WoodenStool,
  type StoolLook,
  type StoolShape,
  type StoolState,
  type StoolTheme,
  type StoolWood,
} from '@/components/ui/wooden-stool'

const WOODS = Object.keys(STOOL_WOODS) as StoolWood[]
const THEMES = Object.keys(STOOL_BLUEPRINTS) as StoolTheme[]
const HEIGHTS = [0.8, 1.2, 1.5, 2] as const
const HEIGHT_NAMES: Record<number, string> = {
  0.8: 'Footstool',
  1.2: 'Stool',
  1.5: 'Tall',
  2: 'Bar',
}
const GRAINS = [0, 0.35, 1] as const
const GRAIN_NAMES: Record<number, string> = { 0: 'Plain', 0.35: 'Soft', 1: 'Strong' }
const STATE_NAMES: Record<StoolState, string> = {
  whole: 'Whole',
  loaded: 'Heavy load',
  broken: 'Break',
  apart: 'Take apart',
}
const STATES = [...STOOL_STATES].sort(
  (a, b) => Object.keys(STATE_NAMES).indexOf(a) - Object.keys(STATE_NAMES).indexOf(b),
)
const titled = (name: string) => name[0].toUpperCase() + name.slice(1)

const DEFAULTS = {
  state: 'whole' as StoolState,
  shape: 'classic' as StoolShape,
  wood: 'honey' as StoolWood,
  grain: 0.35 as (typeof GRAINS)[number],
  height: 1.2 as (typeof HEIGHTS)[number],
  look: 'wood' as StoolLook,
  theme: 'blue' as StoolTheme,
  spin: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'state',
    type: STOOL_STATES.map((state) => `'${state}'`).join(' | '),
    default: "'whole'",
    description:
      'What has happened to it. A change plays the way there: loaded drops a heavy weight on it, broken makes it collapse, apart takes it to pieces. Back to whole undoes it.',
  },
  {
    name: 'shape',
    type: "'classic' | 'tripod'",
    default: "'classic'",
    description: 'Four square legs in a frame of rails, or three turned legs on spokes.',
  },
  {
    name: 'wood',
    type: WOODS.map((wood) => `'${wood}'`).join(' | '),
    default: "'honey'",
    description:
      'The wood it is made of. The grain is worked out by a shader, not read from a picture.',
  },
  {
    name: 'grain',
    type: 'number',
    default: '0.35',
    description: 'How strongly the grain shows, from 0 (plain) to 1 (raw timber).',
  },
  {
    name: 'height',
    type: 'number',
    default: '1.2',
    description: 'Height as a share of the seat’s width, from 0.6 to 2.2.',
  },
  {
    name: 'look',
    type: "'wood' | 'blueprint'",
    default: "'wood'",
    description: 'Satin wood, or the lines it is built from.',
  },
  {
    name: 'theme',
    type: "'blue' | 'dark' | 'light'",
    default: "'blue'",
    description: 'Paper and ink of the blueprint.',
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
    description: 'Off, changes happen at once and nothing turns. Reduced motion does the same.',
  },
]

export function WoodenStoolPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { state, shape, wood, grain, height, look, theme, spin } = settings.values

  const usage = toUsageSnippet({
    component: 'WoodenStool',
    from: '@/components/ui/wooden-stool',
    props: { state, shape, wood, grain, height, look, theme, spin },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / wooden-stool"
      title="Wooden Stool"
      description="A wooden stool modelled in three.js, with sanded edges, satin wood and soft studio light. The grain has no texture file: a shader works it out from where each point lies inside the wood. Drop a heavy weight on it and the legs spread and squash one after the other before it springs back. Break it and it shudders, the seat cracks in two, and every piece falls, hops and lies still. Or take it apart. Drag to turn it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Animation"
            options={STATES}
            value={state}
            onChange={(next) => settings.set('state', next)}
            format={(option) => STATE_NAMES[option]}
          />
          <DemoControlGroup
            title="Shape"
            options={STOOL_SHAPES}
            value={shape}
            onChange={(next) => settings.set('shape', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Wood"
            options={WOODS}
            value={wood}
            onChange={(next) => settings.set('wood', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Grain"
            options={GRAINS}
            value={grain}
            onChange={(next) => settings.set('grain', next)}
            format={(option) => GRAIN_NAMES[option]}
          />
          <DemoControlGroup
            title="Height"
            options={HEIGHTS}
            value={height}
            onChange={(next) => settings.set('height', next)}
            format={(option) => HEIGHT_NAMES[option]}
          />
          <DemoControlGroup
            title="Look"
            options={STOOL_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
            format={titled}
          />
          {look === 'blueprint' ? (
            <DemoControlGroup
              title="Paper"
              options={THEMES}
              value={theme}
              onChange={(next) => settings.set('theme', next)}
              format={titled}
            />
          ) : null}
          <DemoSwitch
            label="Turn by itself"
            checked={spin}
            onCheckedChange={(next) => settings.set('spin', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/wooden-stool/'], usage, props: PROPS }}
    >
      <WoodenStool
        state={state}
        shape={shape}
        wood={wood}
        grain={grain}
        height={height}
        look={look}
        theme={theme}
        spin={spin}
        className="max-w-xl rounded-3xl"
      />
    </DemoPage>
  )
}
