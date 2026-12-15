import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  GESTURE_LABELS,
  HAND_GESTURES,
  HAND_MOTIONS,
  HAND_SIDES,
  HAND_VARIANTS,
  type HandGesture,
  type HandMotion,
  type HandSide,
  type HandVariant,
  ParticleHand,
  ParticleHandPair,
} from '@/components/ui/particle-hand'

const SHOWN = ['One hand', 'All hands', 'Two hands touch'] as const

type Settings = {
  shown: (typeof SHOWN)[number]
  gesture: HandGesture
  variant: HandVariant
  motion: HandMotion
  side: HandSide
  density: number
  glow: number
}

const DEFAULTS: Settings = {
  shown: 'One hand',
  gesture: 'reach',
  variant: 'particles',
  motion: 'sway',
  side: 'right',
  density: 1,
  glow: 1,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'gesture',
    type: "'point' | 'open' | 'offer' | 'two' | 'touch' | 'aim' | 'reach' | 'pinch'",
    default: "'point'",
    description: 'ParticleHand. Which hand to show. A change folds one gesture into the next.',
  },
  {
    name: 'variant',
    type: "'particles' | 'lines' | 'glow'",
    default: "'particles'",
    description: 'Dots in rows, thin contour lines, or a soft hand lit from its edges.',
  },
  {
    name: 'motion',
    type: "'sway' | 'spin' | 'still'",
    default: "'sway'",
    description: 'ParticleHand. What the hand does while it holds the gesture.',
  },
  {
    name: 'side',
    type: "'right' | 'left'",
    default: "'right'",
    description: 'ParticleHand. Left is the mirror image.',
  },
  {
    name: 'color',
    type: 'string',
    default: 'inherited text colour',
    description: 'Any CSS colour. The background is always clear.',
  },
  {
    name: 'density, glow',
    type: 'number',
    default: '1, 1',
    description: 'Share of the dots to draw (0 to 1), and strength of the halo (0 to 2).',
  },
  {
    name: 'loop, onTouch',
    type: 'boolean, () => void',
    default: 'true',
    description: 'ParticleHandPair. Plays again and again, and reports each touch.',
  },
]

const LOOK = ['variant', 'density', 'glow'] as const
const USAGE = {
  'One hand': ['ParticleHand', ['gesture', 'motion', 'side', ...LOOK]],
  'All hands': ['ParticleHand', ['gesture', 'motion', 'side', ...LOOK]],
  'Two hands touch': ['ParticleHandPair', LOOK],
} as const satisfies Record<Settings['shown'], readonly [string, readonly (keyof Settings)[]]>

export function ParticleHandPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { shown, gesture, variant, motion, side, density, glow } = settings.values
  const [component, names] = USAGE[shown]
  const look = { variant, density, glow }

  return (
    <DemoPage
      eyebrow="ui / particle-hand"
      title="Particle Hand"
      description="Eight hands drawn in dots, contour lines or soft light, alone on a clear background. They fold from one gesture into the next, and two of them can meet at the fingertips."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={SHOWN}
            value={shown}
            onChange={(next) => settings.set('shown', next)}
          />
          {shown === 'One hand' ? (
            <DemoControlGroup
              title="Gesture"
              options={HAND_GESTURES}
              value={gesture}
              onChange={(next) => settings.set('gesture', next)}
            />
          ) : null}
          <DemoControlGroup
            title="Drawn in"
            options={HAND_VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
          />
          {shown !== 'Two hands touch' ? (
            <>
              <DemoControlGroup
                title="Motion"
                options={HAND_MOTIONS}
                value={motion}
                onChange={(next) => settings.set('motion', next)}
              />
              <DemoControlGroup
                title="Side"
                options={HAND_SIDES}
                value={side}
                onChange={(next) => settings.set('side', next)}
              />
            </>
          ) : null}
          {variant === 'particles' ? (
            <DemoSlider
              label="Density"
              value={density}
              onValueChange={(next) => settings.set('density', next)}
              min={0.1}
              max={1}
              step={0.05}
            />
          ) : null}
          <DemoSlider
            label="Glow"
            value={glow}
            onValueChange={(next) => settings.set('glow', next)}
            min={0}
            max={2}
            step={0.1}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/particle-hand/'],
        usage: toUsageSnippet({
          component,
          from: '@/components/ui/particle-hand',
          props: Object.fromEntries(names.map((name) => [name, settings.values[name]])),
        }),
        props: PROPS,
      }}
    >
      <div className="relative min-h-[36rem] w-full bg-black text-white">
        {shown === 'One hand' ? (
          <ParticleHand
            {...look}
            gesture={gesture}
            motion={motion}
            side={side}
            className="absolute inset-0"
          />
        ) : null}
        {shown === 'All hands' ? (
          <ul className="grid grid-cols-2 gap-2 p-4 md:grid-cols-4">
            {HAND_GESTURES.map((name) => (
              <li key={name} className="flex flex-col items-center gap-2 pb-3">
                <ParticleHand
                  {...look}
                  gesture={name}
                  motion={motion}
                  side={side}
                  label={GESTURE_LABELS[name]}
                  className="h-60"
                />
                <span className="text-sm text-white/60">{name}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {shown === 'Two hands touch' ? (
          <ParticleHandPair {...look} className="absolute inset-0" />
        ) : null}
      </div>
    </DemoPage>
  )
}
