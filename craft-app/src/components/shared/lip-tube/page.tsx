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
  ApplicatorTip,
  GlossSmear,
  LipTube,
  SMEAR_STATES,
  TIP_STATES,
  TUBE_COLORS,
  TUBE_LOOKS,
  TUBE_STATES,
  TUBE_VIEWS,
  type SmearState,
  type TipState,
  type TubeColor,
  type TubeLook,
  type TubeState,
  type TubeView,
} from '@/components/ui/lip-tube'

const COLORS = Object.keys(TUBE_COLORS) as TubeColor[]
const SWATCHES = Object.fromEntries(COLORS.map((name) => [name, TUBE_COLORS[name].tube])) as Record<
  TubeColor,
  string
>

type Part = 'tube' | 'tip' | 'gloss'

const PARTS: readonly Part[] = ['tube', 'tip', 'gloss']
const PART_NAMES: Record<Part, string> = { tube: 'Tube', tip: 'Applicator tip', gloss: 'Gloss' }
const COMPONENTS: Record<Part, string> = {
  tube: 'LipTube',
  tip: 'ApplicatorTip',
  gloss: 'GlossSmear',
}

const STATE_NAMES: Record<TubeState, string> = {
  whole: 'Closed',
  open: 'Open',
  tilt: 'Tilt',
  squeeze: 'Squeeze',
  push: 'Press flat',
  apart: 'Take apart',
}
const TIP_STATE_NAMES: Record<TipState, string> = {
  whole: 'Still',
  dispense: 'Well up',
  drip: 'Drip',
}
const SMEAR_STATE_NAMES: Record<SmearState, string> = {
  whole: 'Still',
  swipe: 'Swipe',
  shine: 'Shine',
}
const LOOK_NAMES: Record<TubeLook, string> = {
  colour: 'Colour',
  clay: 'Clay',
  wire: 'Mesh',
  split: 'All three',
}
const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

/** What all three parts have in common; each part keeps its own animation next to it. */
const SHARED = {
  color: 'lemon' as TubeColor,
  view: 'angle' as TubeView,
  look: 'colour' as TubeLook,
  spin: false,
}
const DEFAULTS = {
  ...SHARED,
  part: 'tube' as Part,
  tubeState: 'whole' as TubeState,
  tipState: 'whole' as TipState,
  smearState: 'whole' as SmearState,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'color',
    type: union(COLORS),
    default: "'lemon'",
    description:
      'The finish: tube, crimp, cap, tip and gloss are matched per colour in `TUBE_COLORS`. `lemon` is the specification sheet; the others come from `@/lib/colors`. A change blends over.',
  },
  {
    name: 'view',
    type: union(TUBE_VIEWS),
    default: "'angle'",
    description:
      'Where it is seen from. The camera turns there the short way. `sheet` draws front, side, back and three quarters in one canvas, as on a model sheet.',
  },
  {
    name: 'look',
    type: union(TUBE_LOOKS),
    default: "'colour'",
    description:
      'Painted, plain clay, or the clay with its quad mesh drawn on. `split` cuts one picture into the three.',
  },
  {
    name: 'state (LipTube)',
    type: union(TUBE_STATES),
    default: "'whole'",
    description:
      'A change plays the way there. Open twists the tube out of its cap, tilt leans it next to the cap, squeeze presses out a bead, push flattens it from the crimp up, and apart pulls every part off. Squeeze and push loop. Back to whole undoes it.',
  },
  {
    name: 'state (ApplicatorTip)',
    type: union(TIP_STATES),
    default: "'whole'",
    description:
      'Dispense lets gloss swell out of the opening and sink back. Drip turns the tip over: a drop pulls a thread, falls and spreads. Both loop.',
  },
  {
    name: 'state (GlossSmear)',
    type: union(SMEAR_STATES),
    default: "'whole'",
    description:
      'Swipe has the tip gather the gloss and draw it out again. Shine moves a light over it. Both loop.',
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

export function LipTubePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { part, tubeState, tipState, smearState, color, view, look, spin } = settings.values
  const shared = { color, view, look, spin, className: 'max-w-xl rounded-3xl' }

  const state = { tube: tubeState, tip: tipState, gloss: smearState }[part]
  const usage = toUsageSnippet({
    component: COMPONENTS[part],
    from: '@/components/ui/lip-tube',
    props: { color, view, look, state, spin },
    defaults: { ...SHARED, state: 'whole' },
  })

  return (
    <DemoPage
      eyebrow="ui / lip-tube"
      title="Lip Tube"
      description="A lip gloss squeeze tube built in three.js from the numbers on its drawing, with no model file: a 16 mm tube pressed flat into a ribbed seal, a threaded neck, a clear tip cut at a slant and a cap. The bevelled tip and the gloss are components of their own. Twist the tube out of its cap, press it flat, let the tip drip, or draw a smear. Choose a finish, look at it from every side, and show it painted, as clay or with its mesh. Drag to turn it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Part"
            options={PARTS}
            value={part}
            onChange={(next) => settings.set('part', next)}
            format={(option) => PART_NAMES[option]}
          />
          <DemoSwatches
            label="Colour"
            colors={SWATCHES}
            value={color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoControlGroup
            title="View"
            options={TUBE_VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Look"
            options={TUBE_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
            format={(option) => LOOK_NAMES[option]}
          />
          {part === 'tube' && (
            <DemoControlGroup
              title="Animation"
              options={TUBE_STATES}
              value={tubeState}
              onChange={(next) => settings.set('tubeState', next)}
              format={(option) => STATE_NAMES[option]}
            />
          )}
          {part === 'tip' && (
            <DemoControlGroup
              title="Animation"
              options={TIP_STATES}
              value={tipState}
              onChange={(next) => settings.set('tipState', next)}
              format={(option) => TIP_STATE_NAMES[option]}
            />
          )}
          {part === 'gloss' && (
            <DemoControlGroup
              title="Animation"
              options={SMEAR_STATES}
              value={smearState}
              onChange={(next) => settings.set('smearState', next)}
              format={(option) => SMEAR_STATE_NAMES[option]}
            />
          )}
          <DemoSwitch
            label="Turn by itself"
            checked={spin}
            onCheckedChange={(next) => settings.set('spin', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/lip-tube/',
          'src/components/ui/model-stage/',
          'src/lib/colors.ts',
        ],
        usage,
        props: PROPS,
      }}
    >
      {part === 'tube' && <LipTube state={tubeState} {...shared} />}
      {part === 'tip' && <ApplicatorTip state={tipState} {...shared} />}
      {part === 'gloss' && <GlossSmear state={smearState} {...shared} />}
    </DemoPage>
  )
}
