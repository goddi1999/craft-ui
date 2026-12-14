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
  CHIP_CAROUSEL_COLORS,
  ChipCarousel,
  DEFAULT_ITEMS,
  type ChipCarouselColor,
} from '@/components/ui/chip-carousel'

const DEFAULTS = {
  accent: 'blue' as ChipCarouselColor,
  interval: 3000,
  autoPlay: true,
}

const COMPONENT_DEFAULTS = DEFAULTS

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'ChipCarouselItem[]',
    description:
      'One chip and one card each: id, label, a lucide icon, image, alt and the caption description.',
  },
  {
    name: 'accent',
    type: 'ChipCarouselColor',
    default: "'blue'",
    description: 'Fills the chip panel, from the app’s --oklch-* accent tokens.',
  },
  {
    name: 'interval',
    type: 'number',
    default: '3000',
    description: 'Ms each item stays before the next. A click on a chip restarts the wait.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Moves to the next item on its own; pauses while hovered or focused.',
  },
  { name: 'index', type: 'number', description: 'The active item, when controlled.' },
  {
    name: 'defaultIndex',
    type: 'number',
    default: '0',
    description: 'The first active item, when uncontrolled.',
  },
  {
    name: 'onIndexChange',
    type: '(index: number) => void',
    description: 'Called when the active item changes, by autoplay or a chip.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function ChipCarouselPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values
  const [active, setActive] = useState(0)

  const usage = toUsageSnippet({
    component: 'ChipCarousel',
    from: '@/components/ui/chip-carousel',
    props: { items: { expression: 'items' }, ...options },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / chip-carousel"
      title="Chip Carousel"
      align="stretch"
      description="A coloured panel of pill chips that scroll on a loop beside a stack of photo cards. Every few seconds it moves on; the next and previous cards wait tilted at the sides, and the caption fades in on the active one. Hover or focus it to pause, or pick a chip to jump there the short way round."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={CHIP_CAROUSEL_COLORS}
            value={options.accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSlider
            label="Interval"
            value={options.interval}
            onValueChange={(next) => settings.set('interval', next)}
            min={1000}
            max={8000}
            step={250}
            unit="ms"
          />
          <DemoSwitch
            label="Autoplay"
            checked={options.autoPlay}
            onCheckedChange={(next) => settings.set('autoPlay', next)}
          />
          <DemoAction onClick={() => setActive(0)}>Back to the first</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/chip-carousel/'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-6 py-6">
        <ChipCarousel
          aria-label="Features"
          items={DEFAULT_ITEMS}
          index={active}
          onIndexChange={setActive}
          {...options}
        />
        <p className="text-sm text-muted-foreground tabular-nums">
          {active + 1} of {DEFAULT_ITEMS.length} · {DEFAULT_ITEMS[active].label}
        </p>
      </div>
    </DemoPage>
  )
}
