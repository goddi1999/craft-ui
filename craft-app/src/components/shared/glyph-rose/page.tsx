import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GlyphRose } from '@/components/ui/glyph-rose'
import { PALETTE, type PaletteColor } from '@/lib/colors'

type Writing = 'code' | 'love' | 'thanks'
const WRITINGS: readonly Writing[] = ['code', 'love', 'thanks']
const WRITING_NAMES: Record<Writing, string> = { code: 'Code', love: 'Love', thanks: 'Thanks' }
const WRITING_TEXTS: Record<Writing, string | undefined> = {
  code: undefined,
  love: 'love♥',
  thanks: 'thankyou*danke*merci*gracias*',
}

const DEFAULTS = {
  color: 'rose' as PaletteColor,
  writing: 'code' as Writing,
  turn: 0,
  speed: 1,
  showCode: true,
  loop: true,
}

const COLOR_TYPE = 'PaletteColor'
const PROPS: DemoPropDoc[] = [
  {
    name: 'color',
    type: COLOR_TYPE,
    default: "'rose'",
    description: 'The colour of the petals. Dark colours are lifted until they glow on black.',
  },
  {
    name: 'leafColor',
    type: COLOR_TYPE,
    default: "'green'",
    description: 'The colour of stem and leaves.',
  },
  {
    name: 'text',
    type: 'string',
    description: 'What the flower is written with. Without it, the code in the panel.',
  },
  {
    name: 'showCode',
    type: 'boolean',
    default: 'true',
    description: 'Shows the code that types itself under the flower.',
  },
  { name: 'turn', type: 'number', default: '0', description: 'Turns the flower, in degrees.' },
  { name: 'speed', type: 'number', default: '1', description: '1 is the speed of the original.' },
  {
    name: 'loop',
    type: 'boolean',
    default: 'false',
    description: 'Starts over after a short hold.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Plays while it is on screen. With reduced motion the open rose is simply there.',
  },
  {
    name: '...props',
    type: "ComponentProps<'section'>",
    description: 'Any other section attribute.',
  },
]

export function GlyphRosePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { writing, ...options } = settings.values
  const text = WRITING_TEXTS[writing]

  return (
    <DemoPage
      eyebrow="ui / glyph-rose"
      title="Glyph Rose"
      description="A rose written in letters. The stem grows, letters stream up around it into a bud, the bud opens, and single letters come loose. The code below types itself along with it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Petals"
            colors={PALETTE}
            value={options.color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoControlGroup
            title="Written with"
            options={WRITINGS}
            value={writing}
            onChange={(next) => settings.set('writing', next)}
            format={(name) => WRITING_NAMES[name]}
          />
          <DemoSlider
            label="Turn"
            value={options.turn}
            onValueChange={(next) => settings.set('turn', next)}
            min={-180}
            max={180}
            step={5}
            unit="°"
          />
          <DemoSlider
            label="Speed"
            value={options.speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={2}
            step={0.25}
            unit="×"
          />
          <DemoSwitch
            label="Code"
            checked={options.showCode}
            onCheckedChange={(next) => settings.set('showCode', next)}
          />
          <DemoSwitch
            label="Loop"
            checked={options.loop}
            onCheckedChange={(next) => settings.set('loop', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/glyph-rose/', 'src/hooks/use-playhead.ts', 'src/lib/colors.ts'],
        usage: toUsageSnippet({
          component: 'GlyphRose',
          from: '@/components/ui/glyph-rose',
          props: { ...options, ...(text && { text }) },
          defaults: { ...DEFAULTS, loop: false },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full justify-center p-4 sm:p-6">
        <GlyphRose {...options} text={text} />
      </div>
    </DemoPage>
  )
}
