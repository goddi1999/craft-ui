import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { FIREFLY_COLORS, FireflyLoader, type FireflyColor } from '@/components/ui/firefly-loader'

const DEFAULTS = {
  count: 4,
  size: 26,
  duration: 1.5,
  color: 'blue' as FireflyColor,
  glow: 'teal' as FireflyColor,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'count',
    type: 'number',
    default: '4',
    description: 'How many resting dots there are, at least 2.',
  },
  {
    name: 'size',
    type: 'number',
    default: '26',
    description: 'Px diameter of a dot; the spacing and goo scale with it.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '1.5',
    description: 'Seconds for one pass from end to end.',
  },
  {
    name: 'color',
    type: 'FireflyColor',
    default: "'blue'",
    description: 'Accent token of the resting dots.',
  },
  {
    name: 'glow',
    type: 'FireflyColor',
    default: "'teal'",
    description: 'Accent token of the firefly and its glow.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Loading'",
    description: 'What screen readers announce.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function FireflyLoaderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values

  const usage = toUsageSnippet({
    component: 'FireflyLoader',
    from: '@/components/ui/firefly-loader',
    props: { ...options },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / firefly-loader"
      title="Firefly Loader"

      description="A row of resting dots and one glowing firefly that sweeps back and forth over them. Each dot swells as it passes, and a goo filter makes it stretch off one dot and melt into the next."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Dots"
            options={FIREFLY_COLORS}
            value={options.color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoControlGroup
            title="Firefly"
            options={FIREFLY_COLORS}
            value={options.glow}
            onChange={(next) => settings.set('glow', next)}
          />
          <DemoSlider
            label="Count"
            value={options.count}
            onValueChange={(next) => settings.set('count', next)}
            min={2}
            max={7}
            step={1}
          />
          <DemoSlider
            label="Size"
            value={options.size}
            onValueChange={(next) => settings.set('size', next)}
            min={8}
            max={40}
            step={1}
            unit="px"
          />
          <DemoSlider
            label="Pass"
            value={options.duration}
            onValueChange={(next) => settings.set('duration', next)}
            min={0.6}
            max={4}
            step={0.1}
            unit="s"
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/firefly-loader/'], usage, props: PROPS }}
    >
      <FireflyLoader {...options} />
    </DemoPage>
  )
}
