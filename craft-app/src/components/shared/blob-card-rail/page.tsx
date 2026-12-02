import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BlobCard,
  BlobCardRail,
  BlobCardRailItem,
  LetterMorphCard,
} from '@/components/ui/blob-card-rail'

const BIO = [
  ['Ada Lane', false],
  ['is a product', true],
  ['designer', false],
  ['building calm', true],
  ['tools for', false],
  ['small teams', true],
] as const

const PRINCIPLES = ['fast.', 'beautiful.', 'consistent.', 'carefully.', 'timeless.', 'soulful.']

const DEFAULTS = { size: 0.6, grow: 1.18, crosshair: true, stagger: 80 }

const PROPS: DemoPropDoc[] = [
  { name: 'BlobCardRail', type: '{ label?, ticks? }', description: 'The scrolling rail and the tick ruler above it. Children are BlobCardRailItems.' },
  { name: 'BlobCardRailItem', type: '{ title?, width? }', default: 'width 28 (rem)', description: 'One white card with an optional grey caption above.' },
  { name: 'BlobCard.color', type: 'string', default: "'#fbff12'", description: 'Colour of the disc behind the text.' },
  { name: 'BlobCard.rest', type: '[x, y]', default: '[0.79, 0.44]', description: 'Resting centre of the disc, as fractions of the card.' },
  { name: 'BlobCard.size', type: 'number', default: '0.6', description: 'Disc diameter at rest, as a share of the card width.' },
  { name: 'BlobCard.grow', type: 'number', default: '1.18', description: 'How much the disc swells while the pointer is over the card.' },
  { name: 'BlobCard.crosshair', type: 'boolean', default: 'true', description: 'Small cross at the disc centre.' },
  { name: 'LetterMorphCard.words', type: 'string[]', description: 'Words to cycle through, letter by letter.' },
  { name: 'LetterMorphCard.stagger', type: 'number', default: '80', description: 'Ms between one letter changing and the next.' },
]

export function BlobCardRailPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { size, grow, crosshair, stagger } = settings.values

  const usage = toUsageSnippet({
    component: 'BlobCardRail',
    from: '@/components/ui/blob-card-rail',
    imports: ['BlobCardRailItem', 'BlobCard', 'LetterMorphCard'],
    children: `<BlobCardRailItem width={34}>
  <BlobCard${size !== DEFAULTS.size ? ` size={${size}}` : ''}${grow !== DEFAULTS.grow ? ` grow={${grow}}` : ''}${crosshair ? '' : ' crosshair={false}'}>…</BlobCard>
</BlobCardRailItem>
<BlobCardRailItem title="Craft" width={30}>
  <LetterMorphCard words={['Craft', 'Projects', 'Details']}${stagger !== DEFAULTS.stagger ? ` stagger={${stagger}}` : ''} />
</BlobCardRailItem>`,
  })

  return (
    <DemoPage
      eyebrow="ui / blob-card-rail"
      title="Blob Card Rail"
      description="A portfolio-style rail of cards that scrolls sideways under a tick ruler. On the first card a big yellow disc swells and trails the cursor behind the text on a spring; the word card morphs into its next word letter by letter when it scrolls into view, on hover or on click."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Disc size" value={size} min={0.3} max={0.9} step={0.02} onValueChange={(next) => settings.set('size', next)} />
          <DemoSlider label="Hover grow" value={grow} min={1} max={1.6} step={0.02} onValueChange={(next) => settings.set('grow', next)} />
          <DemoSwitch label="Crosshair" checked={crosshair} onCheckedChange={(next) => settings.set('crosshair', next)} />
          <DemoSlider label="Letter stagger" value={stagger} min={20} max={200} step={10} unit="ms" onValueChange={(next) => settings.set('stagger', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/blob-card-rail/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="w-full max-w-[60rem] overflow-hidden rounded-2xl">
        <BlobCardRail label="Portfolio">
          <BlobCardRailItem width={34}>
            <BlobCard size={size} grow={grow} crosshair={crosshair}>
              <p className="m-0 px-[5cqw] pt-[6cqw] text-[6.4cqw] leading-[1.18] tracking-[-0.01em]">
                {BIO.map(([line, indent]) => (
                  <span key={line} className={indent ? 'block pl-[0.8em]' : 'block'}>
                    {line}
                  </span>
                ))}
              </p>
            </BlobCard>
          </BlobCardRailItem>

          <BlobCardRailItem title="Craft" width={30}>
            <LetterMorphCard words={['Craft', 'Projects', 'Details']} stagger={stagger} />
          </BlobCardRailItem>

          <BlobCardRailItem title="Principles" width={13} className="bg-[#fbff12]">
            <ul className="m-0 list-none p-4 text-[15px] leading-[1.25]">
              {PRINCIPLES.map((word) => (
                <li key={word}>Make it {word}</li>
              ))}
            </ul>
          </BlobCardRailItem>

          <BlobCardRailItem title="Elsewhere" width={22}>
            <div className="grid h-full grid-cols-2 grid-rows-[auto_1fr_auto] p-5 text-[17px]">
              <a href="#notes" className="text-inherit no-underline hover:underline">Notes</a>
              <span className="text-right tabular-nums">2025</span>
              <a href="#mail" className="col-span-2 self-center justify-self-center text-inherit no-underline hover:underline">Mail</a>
              <span className="tabular-nums">2019</span>
              <a href="#code" className="text-right text-inherit no-underline hover:underline">Code</a>
            </div>
          </BlobCardRailItem>

          <BlobCardRailItem title="Archive" width={30}>
            <LetterMorphCard words={['Notes', 'Sketch', 'Studio']} stagger={stagger} />
          </BlobCardRailItem>
        </BlobCardRail>
      </div>
    </DemoPage>
  )
}
