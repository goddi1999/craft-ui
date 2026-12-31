import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DEFAULT_TAGLINE, DEFAULT_WORD, LogoGate, type LogoGateProps } from '@/components/ui/logo-gate'
import { pickColors } from '@/lib/colors'

const ACCENTS = pickColors(['royal', 'purple', 'pink', 'coral', 'tangerine', 'green', 'turquoise', 'sky'])
type Accent = keyof typeof ACCENTS

type Show = NonNullable<LogoGateProps['show']>
const SHOWS: readonly Show[] = ['film', 'logo', 'gate']
const SHOW_NAMES: Record<Show, string> = { film: 'Both', logo: 'Logo', gate: 'Gate' }

const DEFAULTS = {
  show: 'film' as Show,
  word: DEFAULT_WORD,
  tagline: DEFAULT_TAGLINE,
  accent: 'tangerine' as Accent,
  speed: 1,
  loop: true,
}

const PROPS: DemoPropDoc[] = [
  { name: 'show', type: "'film' | 'logo' | 'gate'", default: "'film'", description: 'Plays the logo, the gate, or both in a row.' },
  { name: 'word', type: 'string', default: `'${DEFAULT_WORD}'`, description: 'Stands next to the mark. Its letters rise one after the other. Up to about 10 letters fit.' },
  { name: 'tagline', type: 'string', description: 'The line under the logo at the end. An empty text leaves it out.' },
  {
    name: 'halves',
    type: '[left: string, right: string]',
    description: 'Your own mark: two paths in a box of 230 × 276, written with M, L, C and Z and absolute x y pairs. The gap between them becomes the doorway.',
  },
  { name: 'scene', type: 'ReactNode', description: 'What the gate closes over: SVG on a stage of 1920 × 1080.' },
  { name: 'accent', type: 'PaletteColor', description: 'Colours the wall that stands in for a scene.' },
  { name: 'speed', type: 'number', default: '1', description: '1 is the speed of the original.' },
  { name: 'loop', type: 'boolean', default: 'false', description: 'Starts over at the end.' },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Plays while it is on screen. With reduced motion the finished logo is simply there.',
  },
]

export function LogoGatePage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values

  return (
    <DemoPage
      eyebrow="ui / logo-gate"
      title="Logo Gate"
      description="A logo whose two halves swing shut, are taken apart by light and get their word. Then the same halves close over the scene like a gate and shrink back into the logo."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={SHOWS}
            value={options.show}
            onChange={(next) => settings.set('show', next)}
            format={(name) => SHOW_NAMES[name]}
          />
          <DemoTextField label="Word" value={options.word} onValueChange={(next) => settings.set('word', next)} maxLength={10} />
          <DemoTextField label="Tagline" value={options.tagline} onValueChange={(next) => settings.set('tagline', next)} maxLength={60} />
          <DemoSwatches label="Accent" colors={ACCENTS} value={options.accent} onChange={(next) => settings.set('accent', next)} />
          <DemoSlider
            label="Speed"
            value={options.speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={1.5}
            step={0.25}
            unit="×"
          />
          <DemoSwitch label="Loop" checked={options.loop} onCheckedChange={(next) => settings.set('loop', next)} />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/logo-gate/',
          'src/components/ui/hello-film/',
          'src/components/ui/text-dna/',
          'src/hooks/use-playhead.ts',
          'src/lib/film.ts',
          'src/lib/colors.ts',
        ],
        usage: toUsageSnippet({
          component: 'LogoGate',
          from: '@/components/ui/logo-gate',
          props: options,
          defaults: { ...DEFAULTS, loop: false },
        }),
        props: PROPS,
      }}
    >
      <LogoGate {...options} />
    </DemoPage>
  )
}
