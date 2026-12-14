import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  RollingCardStack,
  SAMPLE_CARDS,
  type RollingCardStackLayout,
} from '@/components/ui/rolling-card-stack'

const LAYOUTS = { Desktop: 'desktop', Mobile: 'mobile' } as const satisfies Record<
  string,
  RollingCardStackLayout
>
type LayoutName = keyof typeof LAYOUTS

const DEFAULTS = {
  layout: 'Desktop' as LayoutName,
  autoPlay: false,
  autoPlayInterval: 4000,
  showPagination: true,
}

const COMPONENT_DEFAULTS = {
  layout: 'desktop',
  autoPlay: false,
  autoPlayInterval: 4000,
  showPagination: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'cards',
    type: 'RollingCardItem[]',
    description:
      'The cards, first on top. Each has an id, caption, title, description and image, plus an optional alt, accent, Lucide icon, href and actionLabel.',
  },
  {
    name: 'layout',
    type: "'desktop' | 'mobile'",
    default: "'desktop'",
    description:
      'Wide cards with the text beside the photo, or narrow cards with the photo below and a tighter stack.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'false',
    description: 'Rolls to the next card on a timer. Pauses while the pointer or focus is inside.',
  },
  {
    name: 'autoPlayInterval',
    type: 'number',
    default: '4000',
    description: 'Milliseconds between autoplay steps.',
  },
  {
    name: 'showPagination',
    type: 'boolean',
    default: 'true',
    description: 'Dots and previous / next buttons under the stack.',
  },
  { name: 'index', type: 'number', description: 'The card on top, when controlled.' },
  {
    name: 'defaultIndex',
    type: 'number',
    default: '0',
    description: 'The card on top at first, when uncontrolled.',
  },
  {
    name: 'onIndexChange',
    type: '(index, card) => void',
    description: 'Called when another card comes to the top, by drag, click, dots, keys or timer.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function RollingCardStackPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { layout, ...options } = settings.values
  const [index, setIndex] = useState(0)

  const usage = toUsageSnippet({
    component: 'RollingCardStack',
    from: '@/components/ui/rolling-card-stack',
    props: { cards: { expression: 'cards' }, layout: LAYOUTS[layout], ...options },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / rolling-card-stack"
      title="Rolling Card Stack"
      align="stretch"
      description="Feature cards stacked upward, each one behind a little narrower and higher. Drag the top card sideways and it tilts as it goes; flick it far enough and the stack rolls. Hover a card behind to lift it, click it to bring it to the front, or use the dots and arrow keys."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Layout"
            options={Object.keys(LAYOUTS) as LayoutName[]}
            value={layout}
            onChange={(next) => settings.set('layout', next)}
          />
          <DemoSwitch
            label="Autoplay"
            checked={options.autoPlay}
            onCheckedChange={(next) => settings.set('autoPlay', next)}
          />
          <DemoSlider
            label="Interval"
            value={options.autoPlayInterval}
            onValueChange={(next) => settings.set('autoPlayInterval', next)}
            min={1500}
            max={8000}
            step={500}
            unit="ms"
          />
          <DemoSwitch
            label="Pagination"
            checked={options.showPagination}
            onCheckedChange={(next) => settings.set('showPagination', next)}
          />
          <DemoAction onClick={() => setIndex(0)}>Back to first</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/rolling-card-stack/'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-6 py-6">
        <RollingCardStack
          cards={SAMPLE_CARDS}
          layout={LAYOUTS[layout]}
          index={index}
          onIndexChange={setIndex}
          {...options}
        />
        <p className="text-sm text-muted-foreground tabular-nums">
          {SAMPLE_CARDS[index].caption} · {index + 1} of {SAMPLE_CARDS.length}
        </p>
      </div>
    </DemoPage>
  )
}
