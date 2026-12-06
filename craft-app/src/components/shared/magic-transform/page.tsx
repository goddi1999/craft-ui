import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  MAGIC_TRANSFORM_COLORS,
  MagicTransform,
  type MagicTransformColor,
} from '@/components/ui/magic-transform'

const AXIS_COLORS = [
  'purple',
  'blue',
  'pink',
  'turquoise',
  'orange',
] as const satisfies readonly MagicTransformColor[]

const DEFAULTS = {
  height: 560,
  paused: false,
  duration: 4,
  cardWidth: 220,
  cardHeight: 320,
  gap: 60,
  particles: 18,
  centerSize: 56,
  axisColor: 'purple' as (typeof AXIS_COLORS)[number],
}

const PROPS: DemoPropDoc[] = [
  { name: 'height', type: 'number', default: '560', description: 'Stage height in px.' },
  {
    name: 'cardWidth',
    type: 'number',
    default: '220',
    description: 'Document card width in px.',
  },
  {
    name: 'cardHeight',
    type: 'number',
    default: '320',
    description: 'Document card height in px. The axis is as tall as the cards.',
  },
  {
    name: 'spacing',
    type: 'number',
    default: '130',
    description: 'Space between two documents on the conveyor, in px.',
  },
  {
    name: 'gap',
    type: 'number',
    default: '60',
    description: 'Vertical pitch of the result rows that fan out of the axis, in px.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '4',
    description: 'Seconds per document, which is also the time between two bursts.',
  },
  {
    name: 'particles',
    type: 'number',
    default: '18',
    description: 'Coloured squares sprayed out with each burst.',
  },
  {
    name: 'centerSize',
    type: 'number',
    default: '56',
    description: 'Size of the tile on the axis, in px.',
  },
  {
    name: 'axisColor',
    type: 'MagicTransformColor',
    default: "'purple'",
    description: 'Palette key for the axis line, the tile glow and the wash on the documents.',
  },
  {
    name: 'colors',
    type: 'MagicTransformColor[]',
    default: "['lime', 'pink', 'blue', 'orange', 'purple']",
    description: 'Palette keys of the result chips, top to bottom; particles reuse them.',
  },
  { name: 'icon', type: 'ReactNode', default: '<Atom />', description: 'Glyph inside the tile.' },
  {
    name: 'paused',
    type: 'boolean',
    default: 'false',
    description:
      'Freezes the loop on the current frame. It also stops offscreen and parks on a still of the burst under reduced motion.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the stage.' },
]

export function MagicTransformPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { height, paused, duration, cardWidth, cardHeight, gap, particles, centerSize, axisColor } =
    settings.values

  const usage = toUsageSnippet({
    component: 'MagicTransform',
    from: '@/components/ui/magic-transform',
    props: {
      height,
      paused,
      duration,
      cardWidth,
      cardHeight,
      gap,
      particles,
      centerSize,
      axisColor,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / magic-transform"
      title="Magic Transform"
      description="Documents fly in and come out as colorful results. Each one slides into a glowing axis, disappears behind it, and a fan of tagged result rows bursts out the other side with a spray of particles."
      bleed
      previewClassName="bg-background"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Axis"
            options={AXIS_COLORS}
            value={axisColor}
            onChange={(next) => settings.set('axisColor', next)}
            format={(option) => (
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: MAGIC_TRANSFORM_COLORS[option] }}
                />
                <span className="capitalize">{option}</span>
              </span>
            )}
          />
          <DemoSwitch
            label="Paused"
            checked={paused}
            onCheckedChange={(next) => settings.set('paused', next)}
          />
          <DemoSlider
            label="Height"
            value={height}
            onValueChange={(next) => settings.set('height', next)}
            min={400}
            max={800}
            step={20}
            unit="px"
          />
          <DemoSlider
            label="Duration"
            value={duration}
            onValueChange={(next) => settings.set('duration', next)}
            min={2}
            max={8}
            step={0.5}
            unit="s"
          />
          <DemoSlider
            label="Card width"
            value={cardWidth}
            onValueChange={(next) => settings.set('cardWidth', next)}
            min={160}
            max={280}
            step={10}
            unit="px"
          />
          <DemoSlider
            label="Card height"
            value={cardHeight}
            onValueChange={(next) => settings.set('cardHeight', next)}
            min={220}
            max={400}
            step={10}
            unit="px"
          />
          <DemoSlider
            label="Gap"
            value={gap}
            onValueChange={(next) => settings.set('gap', next)}
            min={40}
            max={80}
            step={2}
            unit="px"
          />
          <DemoSlider
            label="Particles"
            value={particles}
            onValueChange={(next) => settings.set('particles', next)}
            min={0}
            max={40}
          />
          <DemoSlider
            label="Center size"
            value={centerSize}
            onValueChange={(next) => settings.set('centerSize', next)}
            min={40}
            max={80}
            step={2}
            unit="px"
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/magic-transform/'], usage, props: PROPS }}
    >
      <MagicTransform
        height={height}
        paused={paused}
        duration={duration}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
        gap={gap}
        particles={particles}
        centerSize={centerSize}
        axisColor={axisColor}
      />
    </DemoPage>
  )
}
