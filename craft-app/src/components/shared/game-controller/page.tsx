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
  CONTROLLER_COLORS,
  CONTROLLER_LOOKS,
  CONTROLLER_STATES,
  CONTROLLER_VIEWS,
  GameController,
  type ControllerColor,
  type ControllerLook,
  type ControllerState,
  type ControllerView,
} from '@/components/ui/game-controller'

const COLORS = Object.keys(CONTROLLER_COLORS) as ControllerColor[]
const SWATCHES = Object.fromEntries(
  COLORS.map((name) => [name, CONTROLLER_COLORS[name].shell]),
) as Record<ControllerColor, string>

const STATE_NAMES: Record<ControllerState, string> = {
  whole: 'At rest',
  apart: 'Take apart',
  playing: 'Play a round',
  rumble: 'Rumble',
}
const LOOK_NAMES: Record<ControllerLook, string> = {
  colour: 'Colour',
  clay: 'Clay',
  wire: 'Mesh',
  split: 'All three',
}
const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

const DEFAULTS = {
  color: 'graphite' as ControllerColor,
  view: 'angle' as ControllerView,
  look: 'colour' as ControllerLook,
  state: 'whole' as ControllerState,
  spin: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'color',
    type: union(COLORS),
    default: "'graphite'",
    description:
      'The finish: shell, buttons, sticks and trim are matched per colour in `CONTROLLER_COLORS`. A change blends over.',
  },
  {
    name: 'view',
    type: union(CONTROLLER_VIEWS),
    default: "'angle'",
    description:
      'Where it is seen from. The camera turns there the short way. `sheet` draws front, side, back and three quarters in one canvas, as on a model sheet.',
  },
  {
    name: 'look',
    type: union(CONTROLLER_LOOKS),
    default: "'colour'",
    description:
      'Painted, plain clay, or the clay with its quad mesh drawn on. `split` cuts one picture into the three.',
  },
  {
    name: 'state',
    type: union(CONTROLLER_STATES),
    default: "'whole'",
    description:
      'A change plays the way there: apart pulls every part off along its axis, playing moves sticks, buttons and a trigger through a round, rumble shakes it in two bursts. Back to whole undoes it.',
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

export function GameControllerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color, view, look, state, spin } = settings.values

  const usage = toUsageSnippet({
    component: 'GameController',
    from: '@/components/ui/game-controller',
    props: { color, view, look, state, spin },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / game-controller"
      title="Game Controller"
      description="A game controller built in three.js from a handful of rounded and turned shapes, with no model file. Choose a finish, look at it from the front, side or back, or put all views on one sheet. Show it painted, as clay or with its mesh, or all three in one picture. Pull every part off, let the sticks and buttons play a round, or make it rumble. Drag to turn it."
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
            options={CONTROLLER_VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Look"
            options={CONTROLLER_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
            format={(option) => LOOK_NAMES[option]}
          />
          <DemoControlGroup
            title="Animation"
            options={CONTROLLER_STATES}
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
          'src/components/ui/game-controller/',
          'src/components/ui/model-stage/',
          'src/lib/colors.ts',
        ],
        usage,
        props: PROPS,
      }}
    >
      <GameController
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
