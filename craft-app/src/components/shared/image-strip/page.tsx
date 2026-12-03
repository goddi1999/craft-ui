import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ImageStrip, type ImageStripItem } from '@/components/ui/image-strip'

const IMAGES = [
  '/lightbox/cabinet-1000w.webp',
  '/photos-viewer/1.jpg',
  '/lightbox/1-2048w.webp',
  '/grid-reveal/sunset-clouds.webp',
  '/photo-splat/colors.jpg',
  '/lightbox/2-2048w.webp',
  '/photos-viewer/4.jpg',
  '/instagram-post/post.jpg',
  '/lightbox/3-2048w.webp',
  '/photo-splat/reading-nook.jpg',
  '/photos-viewer/2.jpg',
  '/lightbox/4-2048w.webp',
  '/photo-splat/classroom.jpg',
  '/lightbox/5-2048w.webp',
  '/photos-viewer/5.jpg',
  '/lightbox/6-2048w.webp',
  '/photo-splat/team.jpg',
  '/lightbox/7-2048w.webp',
  '/photos-viewer/3.jpg',
  '/photos-viewer/6.jpg',
]

const LABELS = [
  'Planning', 'Sketching', 'Typography', 'Colour', 'Spacing', 'Layout', 'Grids', 'Motion',
  'Easing', 'Magnetism', 'Keyframes', 'Springs', 'Gestures', 'Popovers', 'Layers',
  'Transitions', 'Clipping', 'Morphing', 'Timing', 'Polish',
]

const ITEMS: ImageStripItem[] = LABELS.map((label, index) => ({
  id: label.toLowerCase(),
  label,
  image: IMAGES[index % IMAGES.length],
}))

const DEFAULTS = { panelWidth: 32, minScale: 0.24, focus: 0.45, numbered: true }

const PROPS: DemoPropDoc[] = [
  { name: 'items', type: 'ImageStripItem[]', description: '{ id, label, image, alt? } for each panel, left to right.' },
  { name: 'panelWidth', type: 'number', default: '32', description: 'Width of the largest panel, in % of the strip.' },
  { name: 'aspect', type: 'number', default: '2 / 3', description: 'Width ÷ height of every panel.' },
  { name: 'minScale', type: 'number', default: '0.24', description: 'Size of a panel at the far edges, as a share of the largest.' },
  { name: 'focus', type: 'number', default: '0.45', description: 'Where the largest panel sits, as a share of the width.' },
  { name: 'defaultIndex', type: 'number', default: '0', description: 'Panel at the focus at first.' },
  { name: 'numbered', type: 'boolean', default: 'true', description: "Number the captions '01.', '02.'…" },
  { name: 'onIndexChange', type: '(index) => void', description: 'Called when a different panel reaches the focus.' },
]

export function ImageStripPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { panelWidth, minScale, focus, numbered } = settings.values
  const [current, setCurrent] = useState(0)

  const usage = toUsageSnippet({
    component: 'ImageStrip',
    from: '@/components/ui/image-strip',
    props: { items: { expression: 'items' }, panelWidth, minScale, focus, numbered },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / image-strip"
      title="Image Strip"
      description="A strip of tall, bottom-aligned image panels you drag, flick or scroll sideways. Each panel's size follows where it sits: largest near the focus, shrinking towards the edges, so the row swells and settles as it moves and coasts to a stop after a flick."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Largest panel" value={panelWidth} min={18} max={44} step={1} unit="%" onValueChange={(next) => settings.set('panelWidth', next)} />
          <DemoSlider label="Edge size" value={minScale} min={0.1} max={1} step={0.02} onValueChange={(next) => settings.set('minScale', next)} />
          <DemoSlider label="Focus" value={focus} min={0.2} max={0.8} step={0.01} onValueChange={(next) => settings.set('focus', next)} />
          <DemoSwitch label="Numbered captions" checked={numbered} onCheckedChange={(next) => settings.set('numbered', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/image-strip/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="w-full max-w-[60rem] overflow-hidden rounded-2xl bg-black px-6 pt-8 pb-4 text-white">
        <p className="m-0 text-2xl tracking-tight">interface craft</p>
        <p className="mt-2 mb-8 max-w-md text-sm leading-relaxed text-white/70">
          Twenty small studies in how interfaces look, move and respond. Drag the strip, flick it, or scroll sideways.
        </p>
        <ImageStrip
          items={ITEMS}
          panelWidth={panelWidth}
          minScale={minScale}
          focus={focus}
          numbered={numbered}
          onIndexChange={setCurrent}
        />
        <p className="m-0 mt-2 h-5 text-xs text-white/50" aria-live="off">
          {`${String(current + 1).padStart(2, '0')} / ${ITEMS.length}`}
        </p>
      </div>
    </DemoPage>
  )
}
