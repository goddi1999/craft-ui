import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  HISTORY_TINTS,
  HistoryOverview,
  type HistoryFeel,
  type HistorySurface,
  type HistoryTint,
} from '@/components/ui/history-overview'

import { DEMO_PAGES } from './history-overview.data'

const DEFAULTS = {
  scale: 42,
  surface: 'auto' as HistorySurface,
  tint: 'none' as HistoryTint,
  feel: 'smooth' as HistoryFeel,
}

// "none" shows as a neutral chip; the rest are the 11 studio colours
const TINT_SWATCHES: Record<HistoryTint, string> = { none: '#e4e4e7', ...HISTORY_TINTS }

const PROPS: DemoPropDoc[] = [
  {
    name: 'pages',
    type: '{ id: string; title: string; icon?: ReactNode; content: ReactNode }[]',
    description: 'Visited pages, oldest first. Titles label the cards in the strip.',
  },
  { name: 'current', type: 'string', description: 'Controlled id of the page on screen.' },
  {
    name: 'defaultCurrent',
    type: 'string',
    default: 'the last page',
    description: 'Initial page when uncontrolled.',
  },
  {
    name: 'onCurrentChange',
    type: '(id: string) => void',
    description: 'Called when a card is opened or the back arrow is used.',
  },
  {
    name: 'overviewScale',
    type: 'number',
    default: '0.42',
    description: 'How small pages get in the strip.',
  },
  {
    name: 'surface',
    type: "'auto' | 'light' | 'gray' | 'charcoal' | 'dark'",
    default: "'auto'",
    description: 'The ground behind the pages. auto follows the theme.',
  },
  {
    name: 'tint',
    type: "'none' | 'ink' | 'brown' | 'red' | 'orange' | 'amber' | 'green' | 'turquoise' | 'blue' | 'purple' | 'pink' | 'grey'",
    default: "'none'",
    description: 'One of the 11 studio colours, mixed into the ground so it keeps its lightness.',
  },
  {
    name: 'feel',
    type: "'smooth' | 'snappy' | 'bouncy'",
    default: "'smooth'",
    description: 'Motion preset. Each action (zoom out, open, snap, page turn) has its own spring.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the root; give it a height.' },
]

export function HistoryOverviewPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { scale, surface, tint, feel } = settings.values
  const [current, setCurrent] = useState(DEMO_PAGES[DEMO_PAGES.length - 1].id)

  const usage = toUsageSnippet({
    component: 'HistoryOverview',
    from: '@/components/ui/history-overview',
    props: {
      pages: { expression: 'visited' },
      overviewScale: scale / 100,
      surface,
      tint,
      feel,
      className: 'h-[480px]',
    },
    defaults: { overviewScale: 0.42, surface: 'auto', tint: 'none', feel: 'smooth' },
  })

  return (
    <DemoPage
      eyebrow="ui / history-overview"
      title="History Overview"
      description="Every page you visited, as one zoomable strip. Press the button at the bottom and the page shrinks back into a row of the others; drag, scroll or arrow through them, pick one and it zooms up to fill the screen. On a page, swipe or scroll sideways to turn to the next one."
      bleed
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Surface"
            options={['auto', 'light', 'gray', 'charcoal', 'dark'] as const}
            value={surface}
            onChange={(next) => settings.set('surface', next)}
          />
          <DemoSwatches
            label="Tint"
            colors={TINT_SWATCHES}
            value={tint}
            onChange={(next) => settings.set('tint', next)}
          />
          <DemoControlGroup
            title="Feel"
            options={['smooth', 'snappy', 'bouncy'] as const}
            value={feel}
            onChange={(next) => settings.set('feel', next)}
          />
          <DemoSlider
            label="Strip scale"
            value={scale}
            onValueChange={(next) => settings.set('scale', next)}
            min={28}
            max={60}
            unit="%"
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/history-overview/'], usage, props: PROPS }}
    >
      <div className="w-full p-3 sm:p-5">
        <HistoryOverview
          pages={DEMO_PAGES}
          current={current}
          onCurrentChange={setCurrent}
          overviewScale={scale / 100}
          surface={surface}
          tint={tint}
          feel={feel}
          className="h-[360px] sm:h-[480px]"
        />
      </div>
    </DemoPage>
  )
}
