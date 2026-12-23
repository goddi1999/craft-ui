import { House, LayoutGrid, Mail, PenLine, Sparkle, UserRound } from 'lucide-react'
import { useRef, useState, type UIEvent } from 'react'

import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { IslandNav, useScrollCompact, type IslandNavItem } from '@/components/ui/island-nav'
import { cn } from '@/lib/utils'

const ITEMS: IslandNavItem[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'work', label: 'Work', icon: LayoutGrid },
  { id: 'lab', label: 'Lab', icon: Sparkle },
  { id: 'journal', label: 'Journal', icon: PenLine },
  { id: 'about', label: 'About', icon: UserRound },
  { id: 'contact', label: 'Contact', icon: Mail },
]

/** How far down the window a section has to reach to count as the one being read. */
const READING_LINE = 0.4

const DEFAULTS = { foldOnScroll: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'IslandNavItem[]',
    description: '{ id, label, icon } for each place, in order.',
  },
  {
    name: 'value',
    type: 'string',
    description: 'Controlled active item id. Pair with onValueChange.',
  },
  {
    name: 'defaultValue',
    type: 'string',
    description: 'Starting item when uncontrolled. Defaults to the first.',
  },
  {
    name: 'onValueChange',
    type: '(id: string) => void',
    description: 'Called with the picked item id.',
  },
  {
    name: 'compact',
    type: 'boolean',
    default: 'false',
    description:
      'Folds the nav down to the active item and a "more" button. It opens again while the mouse or the keyboard focus is on it. useScrollCompact() gives this from the scroll direction.',
  },
  {
    name: 'moreLabel',
    type: 'string',
    default: "'Show all sections'",
    description: 'What the "more" button is called.',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'Main'",
    description: 'Accessible name of the nav.',
  },
]

export function IslandNavPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { foldOnScroll } = settings.values
  const [active, setActive] = useState(ITEMS[0].id)
  const scroll = useScrollCompact()
  const sections = useRef(new Map<string, HTMLElement>())
  const page = useRef<HTMLDivElement>(null)

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    scroll.onScroll(event)
    const { scrollTop, clientHeight } = event.currentTarget
    const line = scrollTop + clientHeight * READING_LINE
    const reading = ITEMS.findLast(
      (item) => (sections.current.get(item.id)?.offsetTop ?? 0) <= line,
    )
    if (reading) setActive(reading.id)
  }

  const handleSelect = (id: string) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    page.current?.scrollTo({
      top: sections.current.get(id)?.offsetTop,
      behavior: calm ? 'auto' : 'smooth',
    })
  }

  const usage = toUsageSnippet({
    component: 'IslandNav',
    from: '@/components/ui/island-nav',
    props: {
      items: { expression: 'items' },
      value: { expression: 'active' },
      onValueChange: { expression: 'scrollTo' },
      compact: { expression: 'scroll.compact' },
    },
  })

  return (
    <DemoPage
      eyebrow="ui / island-nav"
      title="Island Nav"
      description="A dark pill of icons, built on Clip-path Tabs. The active item shows its name and the lighter pill follows the mouse. Scroll the page down and it folds to the active item and a more button; scroll up, or go to it with the mouse or the Tab key, and it opens again. After the Nav Dynamic Island by Matthias Oel."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Fold on scroll"
            checked={foldOnScroll}
            onCheckedChange={(next) => settings.set('foldOnScroll', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/island-nav/', 'src/components/ui/clip-path-tabs/'],
        usage,
        props: PROPS,
      }}
    >
      <div
        ref={page}
        role="region"
        aria-label="Example page"
        tabIndex={0}
        onScroll={handleScroll}
        className="relative h-[30rem] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="pointer-events-none sticky top-3 z-10 flex h-0 items-start justify-center">
          <IslandNav
            items={ITEMS}
            value={active}
            onValueChange={handleSelect}
            compact={foldOnScroll && scroll.compact}
            className="pointer-events-auto"
          />
        </div>
        {ITEMS.map((item, index) => (
          <section
            key={item.id}
            ref={(node) => {
              if (node) sections.current.set(item.id, node)
              else sections.current.delete(item.id)
            }}
            aria-label={item.label}
            className={cn('grid h-[30rem] place-items-center', index % 2 === 1 && 'bg-muted')}
          >
            <h2 className="text-5xl font-semibold tracking-tight text-muted-foreground/60">
              {item.label}
            </h2>
          </section>
        ))}
      </div>
    </DemoPage>
  )
}
