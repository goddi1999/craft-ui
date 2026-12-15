import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { WalkLoader } from '@/components/ui/walk-loader'

const CAPTIONS = ['Loading…', '404', 'None'] as const

const DEFAULTS = {
  caption: 'Loading…' as (typeof CAPTIONS)[number],
  duration: 2,
  size: 160,
  shadow: true,
  paused: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'caption',
    type: 'ReactNode',
    description: 'Short muted text under the figure, like “Loading…” or “404”.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '2',
    description: 'Seconds one foot takes for a full stride.',
  },
  { name: 'size', type: 'number', default: '160', description: 'Px height of the figure.' },
  {
    name: 'shadow',
    type: 'boolean',
    default: 'true',
    description: 'Draws the soft shadow under the feet.',
  },
  {
    name: 'paused',
    type: 'boolean',
    default: 'false',
    description: 'Freezes the figure mid-step.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Loading'",
    description: 'What screen readers announce. With a caption, they read that instead.',
  },
  {
    name: '...props',
    type: "ComponentProps<'span'>",
    description: 'Any other span attribute, merged onto the root.',
  },
]

export function WalkLoaderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { caption: choice, ...options } = settings.values
  const caption = choice === 'None' ? undefined : choice

  const usage = toUsageSnippet({
    component: 'WalkLoader',
    from: '@/components/ui/walk-loader',
    props: { caption, ...options },
    defaults: { ...DEFAULTS, caption: undefined },
  })

  return (
    <DemoPage
      eyebrow="ui / walk-loader"
      title="Walk Loader"
      description="A hunched little figure trudging on the spot while you wait: a head, a coat and two shoes, no legs. It takes the current text colour and runs on CSS alone, so it keeps walking while the page is busy."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Caption"
            options={CAPTIONS}
            value={choice}
            onChange={(next) => settings.set('caption', next)}
          />
          <DemoSlider
            label="Stride"
            value={options.duration}
            onValueChange={(next) => settings.set('duration', next)}
            min={0.8}
            max={5}
            step={0.1}
            unit="s"
          />
          <DemoSlider
            label="Size"
            value={options.size}
            onValueChange={(next) => settings.set('size', next)}
            min={48}
            max={240}
            step={8}
            unit="px"
          />
          <DemoSwitch
            label="Shadow"
            checked={options.shadow}
            onCheckedChange={(next) => settings.set('shadow', next)}
          />
          <DemoSwitch
            label="Paused"
            checked={options.paused}
            onCheckedChange={(next) => settings.set('paused', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/walk-loader/'], usage, props: PROPS }}
    >
      <WalkLoader caption={caption} {...options} />
    </DemoPage>
  )
}
