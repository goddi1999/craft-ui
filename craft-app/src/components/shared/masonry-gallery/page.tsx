import { useRef, useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  Lightbox,
  LightboxCaption,
  LightboxClose,
  LightboxContent,
  LightboxFooter,
  LightboxHeader,
  LightboxItem,
  LightboxMedia,
  LightboxNext,
  LightboxPrevious,
  LightboxSlide,
  LightboxSlides,
  LightboxZoom,
  createLightboxHandle,
} from '@/components/ui/lightbox'
import { MasonryGallery, type MasonryItem } from '@/components/ui/masonry-gallery'
import { Toaster, toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

import { CATEGORIES, createFeed } from './masonry-gallery.feed'

const feed = createFeed()
const viewer = createLightboxHandle()

const DEFAULTS = {
  minColumnWidth: 200,
  gap: 16,
  latency: 900,
  title: true,
  author: true,
  category: true,
  save: true,
  copyLink: true,
  expand: true,
}

const PART_LABELS = {
  title: 'Title',
  author: 'Author',
  category: 'Category chip',
  save: 'Save button',
  copyLink: 'Copy link button',
  expand: 'Expand button',
} as const

type Part = keyof typeof PART_LABELS

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'MasonryItem[]',
    description:
      '{ id, src, width, height, title, author?, category? }. Width and height reserve each card’s shape before the image loads, so nothing jumps.',
  },
  {
    name: 'hasMore / onLoadMore',
    type: 'boolean / () => Promise<void>',
    default: 'false',
    description:
      'When more exist, the gallery calls onLoadMore as the end comes within `loadAhead` px, one request at a time, with placeholder cards until it settles.',
  },
  {
    name: 'loadAhead',
    type: 'number',
    default: '800',
    description: 'How early to fetch, in px before the end.',
  },
  {
    name: 'minColumnWidth / maxColumns',
    type: 'number',
    default: '220 / 6',
    description: 'As many columns as fit the container (not the viewport), at least 2.',
  },
  {
    name: 'gap',
    type: 'number',
    default: '16',
    description: 'Space between cards and columns, in px.',
  },
  {
    name: 'savedIds / onSavedChange',
    type: 'Set<string> / (id, saved) => void',
    description:
      'The hover Save button; controlled, or kept inside the gallery when savedIds is left out.',
  },
  {
    name: 'onItemOpen',
    type: '(item) => void',
    description: 'A card or its expand button was pressed, e.g. open a lightbox.',
  },
  {
    name: 'onCopyLink',
    type: '(item) => void',
    description: 'Shows the copy-link button; leave out to hide it.',
  },
]

const USAGE = `import { MasonryGallery, type MasonryItem } from '@/components/ui/masonry-gallery'

const [items, setItems] = useState<MasonryItem[]>([])
const [hasMore, setHasMore] = useState(true)

<MasonryGallery
  items={items}
  hasMore={hasMore}
  onLoadMore={async () => {
    const page = await fetchPins(items.length)
    setItems((current) => [...current, ...page.items])
    setHasMore(page.hasMore)
  }}
/>`

export function MasonryGalleryPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { minColumnWidth, gap, latency } = settings.values
  const show = {
    title: settings.values.title,
    author: settings.values.author,
    category: settings.values.category,
    save: settings.values.save,
    copyLink: settings.values.copyLink,
    expand: settings.values.expand,
  }
  const scrollRef = useRef<HTMLDivElement>(null)

  const [category, setCategory] = useState<string>('All')
  const [items, setItems] = useState<MasonryItem[]>([])
  const [hasMore, setHasMore] = useState(true)
  const [saved, setSaved] = useState<ReadonlySet<string>>(() => new Set())
  // Bumped to drop an in-flight page that belongs to a feed that was since reset.
  const generation = useRef(0)

  const restart = (nextCategory: string) => {
    generation.current += 1
    setCategory(nextCategory)
    setItems([])
    setHasMore(true)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  const handleLoadMore = async () => {
    const run = generation.current
    const page = Math.ceil(items.length / 12)
    const result = await feed.fetchPage(page, category, latency)
    if (run !== generation.current) return
    setItems((current) => [...current, ...result.items])
    setHasMore(result.hasMore)
  }

  const handleSavedChange = (id: string, next: boolean) => {
    setSaved((current) => {
      const updated = new Set(current)
      if (next) updated.add(id)
      else updated.delete(id)
      return updated
    })
    toast(next ? 'Saved to your board' : 'Removed from your board')
  }

  const handleCopyLink = (item: MasonryItem) => {
    void navigator.clipboard?.writeText(new URL(item.src, window.location.origin).href)
    toast('Link copied')
  }

  const handleOpen = (item: MasonryItem) => {
    viewer.open(items.findIndex((entry) => entry.id === item.id))
  }

  return (
    <DemoPage
      eyebrow="ui / masonry-gallery"
      title="Masonry Gallery"
      description="A Pinterest-style feed. Cards drop into the shortest column so the bottoms stay even, and the next page is fetched before you reach the end, with placeholder cards while it loads. Here the fetch is simulated: eight pages of twelve, with a delay you can tune."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Min column width"
            value={minColumnWidth}
            onValueChange={(next) => settings.set('minColumnWidth', next)}
            min={140}
            max={320}
            step={10}
            unit="px"
          />
          <DemoSlider
            label="Gap"
            value={gap}
            onValueChange={(next) => settings.set('gap', next)}
            min={8}
            max={28}
            step={2}
            unit="px"
          />
          <DemoSlider
            label="Simulated latency"
            value={latency}
            onValueChange={(next) => settings.set('latency', next)}
            min={200}
            max={2500}
            step={100}
            unit="ms"
          />
          {(Object.keys(PART_LABELS) as Part[]).map((part) => (
            <DemoSwitch
              key={part}
              label={PART_LABELS[part]}
              checked={show[part]}
              onCheckedChange={(next) => settings.set(part, next)}
            />
          ))}
          <DemoAction onClick={() => restart(category)}>Reload feed</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/masonry-gallery/'], usage: USAGE, props: PROPS }}
    >
      <div ref={scrollRef} className="h-[680px] overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-10 flex items-center gap-2 overflow-x-auto bg-background/90 px-4 py-3 backdrop-blur-md [scrollbar-width:none]">
          {CATEGORIES.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => restart(name)}
              aria-pressed={category === name}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-semibold outline-none transition-[background-color,color,scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]',
                category === name
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {name}
            </button>
          ))}
          <span className="ml-auto shrink-0 pl-3 text-xs text-muted-foreground tabular-nums">
            {items.length} pins · {saved.size} saved
          </span>
        </div>

        <MasonryGallery
          key={category}
          items={items}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          minColumnWidth={minColumnWidth}
          gap={gap}
          savedIds={saved}
          onSavedChange={handleSavedChange}
          onItemOpen={handleOpen}
          onCopyLink={handleCopyLink}
          show={show}
          className="px-4 pt-1"
        />
      </div>

      <Lightbox handle={viewer}>
        <LightboxContent aria-label="Pins">
          <LightboxSlides aria-label="Pins" aria-roledescription="carousel">
            {items.map((item, index) => (
              <LightboxSlide key={item.id}>
                <LightboxItem index={index} caption={item.title}>
                  <LightboxZoom>
                    <LightboxMedia width={item.width} height={item.height}>
                      <img
                        src={item.src}
                        alt={item.title}
                        width={item.width}
                        height={item.height}
                        draggable={false}
                      />
                    </LightboxMedia>
                  </LightboxZoom>
                </LightboxItem>
              </LightboxSlide>
            ))}
          </LightboxSlides>
          <LightboxHeader>
            <LightboxClose />
          </LightboxHeader>
          <LightboxPrevious />
          <LightboxNext />
          <LightboxFooter>
            <LightboxCaption />
          </LightboxFooter>
        </LightboxContent>
      </Lightbox>
      <Toaster />
    </DemoPage>
  )
}
