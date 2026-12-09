import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { Ai01 } from '@/components/shared/ai01'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { galleryPhotos } from '@/components/shared/masonry-gallery'
import { TunnelGallery, type TunnelGalleryItem } from '@/components/ui/tunnel-gallery'

const PHOTOS: TunnelGalleryItem[] = galleryPhotos('wide').map((photo) => ({
  id: photo.id,
  src: photo.src,
  title: photo.title,
  subtitle: photo.author,
}))

const DEFAULTS = { speed: 70, length: 16, floorText: 'THINK', showCaption: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'query / search',
    type: 'string / ReactNode',
    description:
      'query filters by title (every word, any order). Once typing pauses, the matching photos fly out of their screens into a stack in the middle that swipes left and right; clearing the search flies them home. search floats a field at the top, e.g. <Ai01 fullWidth />.',
  },
  {
    name: 'searchDelay / maxResults',
    type: 'number',
    default: '280 / 10',
    description:
      'How long typing must pause before the corridor filters, and how many photos stack.',
  },
  {
    name: 'items',
    type: 'TunnelGalleryItem[]',
    description:
      '{ id, src, title, subtitle? }. Dealt onto the screens along both walls and repeated as the corridor loops.',
  },
  {
    name: 'floorText',
    type: 'string',
    default: "'THINK'",
    description: 'The word painted down the middle of the floor every few steps. Empty hides it.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '70',
    description:
      'Idle walking pace in px per second, easing back in a moment after you stop. 0 stands still; it is off under reduced motion.',
  },
  {
    name: 'length',
    type: 'number',
    default: '16',
    description: 'Screen columns along each wall before the corridor repeats.',
  },
  {
    name: 'height',
    type: 'number',
    default: '560',
    description:
      'Stage height in px. The corridor is drawn for 1100 px of width and scales down to fit.',
  },
  {
    name: 'onItemOpen',
    type: '(item) => void',
    description:
      'A screen was pressed, or Enter on the highlighted one. Either way its photo flies to the middle of the viewport on an S-curve, and × (or Escape) flies it back.',
  },
  {
    name: 'showCaption',
    type: 'boolean',
    default: 'true',
    description: 'Names the highlighted or hovered screen at the bottom left.',
  },
]

const USAGE = `import { TunnelGallery } from '@/components/ui/tunnel-gallery'

const [query, setQuery] = useState('')

<TunnelGallery
  items={photos}
  query={query}
  search={<Ai01 fullWidth value={query} onValueChange={setQuery} />}
  floorText="THINK"
/>`

export function TunnelGalleryPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { speed, length, floorText, showCaption } = settings.values
  const [query, setQuery] = useState('')

  return (
    <DemoPage
      eyebrow="ui / tunnel-gallery"
      title="Tunnel Gallery"
      description="A dark corridor lined with screens, after a video-wall installation. Scroll, drag or use the arrow keys to walk it; left alone it drifts forward, and it loops so it never ends. Screens come out of the dark ahead and fade as you pass, the nearest is outlined and named, and pressing a screen flies its photo to the middle of the viewport; × sends it back to its screen. Search by title and the matches fly out of their screens into a stack you can swipe through."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Walking pace"
            value={speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0}
            max={240}
            step={10}
            unit="px/s"
          />
          <DemoSlider
            label="Length"
            value={length}
            onValueChange={(next) => settings.set('length', next)}
            min={8}
            max={24}
            step={1}
          />
          <DemoTextField
            label="Floor text"
            value={floorText}
            onValueChange={(next) => settings.set('floorText', next)}
          />
          <DemoSwitch
            label="Caption"
            checked={showCaption}
            onCheckedChange={(next) => settings.set('showCaption', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/tunnel-gallery/'], usage: USAGE, props: PROPS }}
    >
      <TunnelGallery
        items={PHOTOS}
        speed={speed}
        length={length}
        floorText={floorText}
        showCaption={showCaption}
        query={query}
        search={
          <div className="dark text-foreground">
            <Ai01
              fullWidth
              value={query}
              onValueChange={setQuery}
              placeholder="Search photos by title, e.g. laptop"
              clearOnSubmit={false}
              showDropDown={false}
              showMic={false}
              composerShellClassName="bg-black/50 backdrop-blur-xl border-white/15"
            />
          </div>
        }
        label="Photos"
        className="w-full"
      />
    </DemoPage>
  )
}
