import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { toEaseString, type EaseChoice } from '@/components/ui/ease-visualizer'
import {
  LIQUID_DIRECTIONS,
  LIQUID_SHAPES,
  LiquidFill,
  type LiquidColor,
  type LiquidDirection,
  type LiquidShape,
} from '@/components/ui/liquid-fill'

import { ColorSwatches } from './ColorSwatches'

const EASES = Object.fromEntries(
  (
    [
      { family: 'power2', type: 'out' },
      { family: 'none', type: 'out' },
      { family: 'power3', type: 'inOut' },
      { family: 'expo', type: 'out' },
      { family: 'back', type: 'out' },
      { family: 'elastic', type: 'out' },
    ] satisfies EaseChoice[]
  ).map((choice) => [toEaseString(choice), choice as EaseChoice]),
)

const LEVELS = [0, 25, 50, 75, 100] as const

const DEFAULTS = {
  shape: 'circle' as LiquidShape,
  direction: 'up' as LiquidDirection,
  value: 64,
  color: 'blue' as LiquidColor,
  seconds: 2,
  ease: 'power2.out',
  showValue: true,
}

const PROPS: DemoPropDoc[] = [
  { name: 'value', type: 'number', description: 'How full it is, 0 to 100.' },
  { name: 'label', type: 'string', description: 'What is measured, for screen readers.' },
  {
    name: 'shape',
    type: "'circle' | 'pill'",
    default: "'circle'",
    description: 'A round glass, or a wide pill with longer waves.',
  },
  {
    name: 'direction',
    type: "'up' | 'right'",
    default: "'up' in a circle, 'right' in a pill",
    description: 'Where the liquid goes: up from the bottom, or from left to right.',
  },
  {
    name: 'color',
    type: 'LiquidColor',
    default: "'blue'",
    description: 'Any agent bot colour, white or the violet accent.',
  },
  {
    name: 'seconds',
    type: 'number',
    default: '2',
    description: 'How long the liquid takes to a new level.',
  },
  {
    name: 'ease',
    type: 'EaseChoice',
    default: 'power2.out',
    description: 'How it gets there: any ease of the Ease Visualizer.',
  },
  {
    name: 'showValue',
    type: 'boolean',
    default: 'true',
    description: 'The number in the middle. It changes colour where the liquid covers it.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Sets the size: size-20 for a circle, only a width such as w-80 for a pill.',
  },
]

/** What each shape does on its own. */
const USUAL_DIRECTION: Record<LiquidShape, LiquidDirection> = { circle: 'up', pill: 'right' }
const DIRECTION_NAMES: Record<LiquidDirection, string> = {
  up: 'bottom to top',
  right: 'left to right',
}

export function LiquidFillPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { shape, direction, value, color, seconds, ease, showValue } = settings.values
  const choice = EASES[ease]

  const handleShapeChange = (next: LiquidShape) => {
    settings.set('shape', next)
    settings.set('direction', USUAL_DIRECTION[next])
  }

  const usage = toUsageSnippet({
    component: 'LiquidFill',
    from: '@/components/ui/liquid-fill',
    props: {
      value,
      label: 'Lesson progress',
      shape,
      direction: direction === USUAL_DIRECTION[shape] ? undefined : direction,
      color,
      seconds,
      ease:
        ease === DEFAULTS.ease
          ? undefined
          : { expression: `{ family: '${choice.family}', type: '${choice.type}' }` },
      showValue,
    },
    defaults: {
      shape: DEFAULTS.shape,
      color: DEFAULTS.color,
      seconds: DEFAULTS.seconds,
      showValue: true,
    },
  })

  return (
    <DemoPage
      eyebrow="ui / liquid-fill"
      title="Liquid Fill"
      description="A percentage that pours into a glass, round or a wide pill. Two waves run against each other while the level moves, and once it is reached the surface calms down. The number counts along and changes colour where the liquid covers it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Shape"
            options={LIQUID_SHAPES}
            value={shape}
            onChange={handleShapeChange}
          />
          <DemoControlGroup
            title="Direction"
            options={LIQUID_DIRECTIONS}
            value={direction}
            onChange={(next) => settings.set('direction', next)}
            format={(option) => DIRECTION_NAMES[option]}
          />
          <DemoSlider
            label="Value"
            value={value}
            onValueChange={(next) => settings.set('value', next)}
            min={0}
            max={100}
            unit="%"
          />
          <DemoControlGroup
            title="Pour to"
            options={LEVELS}
            value={value as (typeof LEVELS)[number]}
            onChange={(next) => settings.set('value', next)}
            format={(level) => `${level}%`}
          />
          <ColorSwatches
            value={color}
            level={value}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoSlider
            label="Seconds"
            value={seconds}
            onValueChange={(next) => settings.set('seconds', next)}
            min={0.5}
            max={6}
            step={0.5}
            unit=" s"
          />
          <DemoControlGroup
            title="Ease"
            options={Object.keys(EASES)}
            value={ease}
            onChange={(next) => settings.set('ease', next)}
          />
          <DemoSwitch
            label="Number"
            checked={showValue}
            onCheckedChange={(next) => settings.set('showValue', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/liquid-fill/'], usage, props: PROPS }}
    >
      <LiquidFill
        value={value}
        label="Lesson progress"
        shape={shape}
        direction={direction}
        color={color}
        seconds={seconds}
        ease={choice}
        showValue={showValue}
        className={shape === 'circle' ? 'size-64' : 'max-w-xl'}
      />
    </DemoPage>
  )
}
