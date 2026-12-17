import { Bookmark } from 'lucide-react'
import type { ReactNode } from 'react'

import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { MagicBook, type MagicBookPalette } from '@/components/ui/magic-book'

const PALETTES = ['prism', 'aurora'] as const satisfies readonly MagicBookPalette[]
const REVEALS = ['bookmark', 'photo', 'nothing'] as const
type Reveal = (typeof REVEALS)[number]

const DEFAULTS = { palette: 'prism' as MagicBookPalette, reveal: 'bookmark' as Reveal, repeat: 'once' as 'once' | 'loop' }

const LABELS = {
  prism: 'Prism',
  aurora: 'Aurora',
  bookmark: 'Bookmark',
  photo: 'Photo',
  nothing: 'Nothing',
  once: 'Once',
  loop: 'Loop',
} as const

const REVEALED: Record<Reveal, ReactNode> = {
  bookmark: (
    <Bookmark
      aria-hidden
      strokeWidth={1.5}
      className="size-20 fill-white text-white drop-shadow-[0_6px_18px_rgb(20_10_60/0.55)]"
    />
  ),
  photo: (
    <img
      src="/lightbox/1-640w.webp"
      alt=""
      className="h-28 w-40 max-w-none rounded-xl object-cover shadow-[0_12px_32px_rgb(20_10_60/0.6)]"
    />
  ),
  nothing: null,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'children',
    type: 'ReactNode',
    description: 'What the open book reveals. It rises out of the spine and goes back before the book shuts.',
  },
  { name: 'palette', type: "'prism' | 'aurora'", default: "'prism'", description: 'Colours of the pages and the cover.' },
  { name: 'autoPlay', type: 'boolean', default: 'false', description: 'Play once when it comes into view.' },
  { name: 'loop', type: 'boolean', default: 'false', description: 'Start again after a short rest.' },
  { name: 'buttonLabel', type: 'ReactNode', default: "'Open the book'", description: 'Text on the button.' },
  { name: 'showButton', type: 'boolean', default: 'true', description: 'Hide it to drive the book through ref.' },
  {
    name: 'ref',
    type: '{ play(): Promise<void>; seek(seconds): void }',
    description: 'Play it, or show one exact moment. play resolves when the book is at rest again.',
  },
  {
    name: 'onStateChange',
    type: "(state: 'idle' | 'playing' | 'done') => void",
    description: 'Follows the run.',
  },
]

export function MagicBookPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { palette, reveal, repeat } = settings.values
  const loop = repeat === 'loop'

  return (
    <DemoPage
      eyebrow="ui / magic-book"
      title="Magic Book"
      description="A book made of light, drawn in 2D with a real camera angle. It dips and opens, turns its pages with a late, whipping edge, falls shut with weight and spins once. Every moment is a function of time."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Palette"
            options={PALETTES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
            format={(value) => LABELS[value]}
          />
          <DemoControlGroup
            title="Reveal"
            options={REVEALS}
            value={reveal}
            onChange={(next) => settings.set('reveal', next)}
            format={(value) => LABELS[value]}
          />
          <DemoControlGroup
            title="Play"
            options={['once', 'loop'] as const}
            value={repeat}
            onChange={(next) => settings.set('repeat', next)}
            format={(value) => LABELS[value]}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/magic-book/'],
        usage: toUsageSnippet({
          component: 'MagicBook',
          from: '@/components/ui/magic-book',
          props: { palette, loop },
          defaults: { palette: 'prism', loop: false },
          children: reveal === 'nothing' ? undefined : '<YourReveal />',
        }),
        props: PROPS,
      }}
    >
      <MagicBook palette={palette} loop={loop} autoPlay className="py-4">
        {REVEALED[reveal]}
      </MagicBook>
    </DemoPage>
  )
}
