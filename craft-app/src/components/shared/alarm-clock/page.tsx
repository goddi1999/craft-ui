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
  CLOCK_COLORS,
  CLOCK_LOOKS,
  CLOCK_STATES,
  CLOCK_VIEWS,
  AlarmClock,
  type ClockColor,
  type ClockLook,
  type ClockState,
  type ClockView,
} from '@/components/ui/alarm-clock'

const COLORS = Object.keys(CLOCK_COLORS) as ClockColor[]
const SWATCHES = Object.fromEntries(
  COLORS.map((name) => [name, CLOCK_COLORS[name].shell]),
) as Record<ClockColor, string>

const STATE_NAMES: Record<ClockState, string> = {
  whole: 'At rest',
  apart: 'Take apart',
  ticking: 'Tick',
  ringing: 'Ring',
}
const LOOK_NAMES: Record<ClockLook, string> = {
  colour: 'Colour',
  clay: 'Clay',
  wire: 'Mesh',
  split: 'All three',
}
const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

const DEFAULTS = {
  color: 'coral' as ClockColor,
  view: 'angle' as ClockView,
  look: 'colour' as ClockLook,
  state: 'whole' as ClockState,
  spin: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'color',
    type: union(COLORS),
    default: "'coral'",
    description:
      'The finish: shell, dial, hands, metal and second hand are matched per colour in `CLOCK_COLORS`. A change blends over.',
  },
  {
    name: 'view',
    type: union(CLOCK_VIEWS),
    default: "'angle'",
    description:
      'Where it is seen from. The camera turns there the short way. `sheet` draws front, side, back and three quarters in one canvas, as on a model sheet.',
  },
  {
    name: 'look',
    type: union(CLOCK_LOOKS),
    default: "'colour'",
    description:
      'Painted, plain clay, or the clay with its quad mesh drawn on. `split` cuts one picture into the three.',
  },
  {
    name: 'state',
    type: union(CLOCK_STATES),
    default: "'whole'",
    description:
      'A change plays the way there: apart pulls every part off along its axis, ticking steps the second hand once a second, ringing swings the hammer between the bells and makes the clock hop. Back to whole undoes it.',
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

export function AlarmClockPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color, view, look, state, spin } = settings.values

  const usage = toUsageSnippet({
    component: 'AlarmClock',
    from: '@/components/ui/alarm-clock',
    props: { color, view, look, state, spin },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / alarm-clock"
      title="Alarm Clock"
      description="A twin-bell alarm clock built in three.js from a handful of turned shapes, with no model file. Choose a finish, look at it from the front, side or back, or put all views on one sheet. Show it painted, as clay or with its mesh, or all three in one picture. Pull every part off, let it tick, or let it ring. Drag to turn it."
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
            options={CLOCK_VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Look"
            options={CLOCK_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
            format={(option) => LOOK_NAMES[option]}
          />
          <DemoControlGroup
            title="Animation"
            options={CLOCK_STATES}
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
          'src/components/ui/alarm-clock/',
          'src/components/ui/model-stage/',
          'src/lib/colors.ts',
        ],
        usage,
        props: PROPS,
      }}
    >
      <AlarmClock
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
