import type { ReactNode } from 'react'

import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BookmarkCollect } from '@/components/ui/bookmark-collect'

import { expandableCards, imageCards } from './bookmark-collect.cards'

const KINDS = ['images', 'expandable', 'gradients'] as const
type Kind = (typeof KINDS)[number]

const DEFAULTS = { cards: 'images' as Kind }

const LABELS: Record<Kind, string> = {
  images: 'Images',
  expandable: 'Expandable',
  gradients: 'Gradients',
}

const CARDS: Record<Kind, ReactNode> = {
  images: imageCards,
  expandable: expandableCards,
  gradients: null,
}

const USAGE: Record<Kind, string> = {
  images: `import { BookmarkCollect } from '@/components/ui/bookmark-collect'

<BookmarkCollect>
  {photos.map((src) => (
    <img key={src} src={src} alt="" />
  ))}
</BookmarkCollect>`,
  expandable: `import { BookmarkCollect, BookmarkCollectCard } from '@/components/ui/bookmark-collect'
import { Expandable, ExpandableCard } from '@/components/ui/expandable'

<BookmarkCollect>
  {items.map((item) => (
    <BookmarkCollectCard key={item.id} contentWidth={240}>
      {(size) => (
        <Expandable>
          <ExpandableCard collapsedSize={size}>{item.title}</ExpandableCard>
        </Expandable>
      )}
    </BookmarkCollectCard>
  ))}
</BookmarkCollect>`,
  gradients: `import { BookmarkCollect } from '@/components/ui/bookmark-collect'

<BookmarkCollect />`,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'children',
    type: 'ReactNode',
    description:
      'The cards, one per child: images, a BookmarkCollectCard, any element. They fill the same slots and repeat as needed, so the motion never changes. Without children it shows gradient cards.',
  },
  {
    name: 'contentWidth',
    type: 'number',
    description:
      'BookmarkCollectCard: lay the content out at this width and scale it down to the slot, so a full-size card keeps its proportions.',
  },
  {
    name: 'children (card)',
    type: 'ReactNode | ({ width, height }) => ReactNode',
    description: 'BookmarkCollectCard: content, or a function that gets the size to fill, for cards with fixed sizes.',
  },
  {
    name: 'buttonLabel',
    type: 'ReactNode',
    default: "'Play splash'",
    description: 'Text on the grey button.',
  },
  {
    name: 'showButton',
    type: 'boolean',
    default: 'true',
    description: 'Hide it to play the splash from your own control, e.g. on app start.',
  },
  {
    name: 'ref',
    type: '{ play(): Promise<void> }',
    description: 'Play it from outside; resolves when the bookmark has reached the centre.',
  },
  {
    name: 'onStateChange',
    type: "(state: 'idle' | 'playing' | 'done') => void",
    description: 'Follows the run.',
  },
]

export function BookmarkCollectPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { cards } = settings.values

  return (
    <DemoPage
      eyebrow="ui / bookmark-collect"
      title="Bookmark Collect"
      description="A splash screen for a save-it-for-later app: the bookmark swells to black, cards stack up in a receding zigzag, then a small bookmark pulls them and a rush of blurred others into itself on its way to the centre. Any card works; the motion stays the same."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Cards"
            options={KINDS}
            value={cards}
            onChange={(next) => settings.set('cards', next)}
            format={(kind) => LABELS[kind]}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/bookmark-collect/'],
        usage: USAGE[cards],
        props: PROPS,
      }}
    >
      <BookmarkCollect key={cards} className="py-4">
        {CARDS[cards]}
      </BookmarkCollect>
    </DemoPage>
  )
}
