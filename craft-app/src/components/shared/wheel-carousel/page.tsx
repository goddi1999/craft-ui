import { useRef, useState } from 'react'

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
  DEFAULT_WHEEL_ITEMS,
  WheelCarousel,
  type WheelCarouselHandle,
} from '@/components/ui/wheel-carousel'

const SIDES = ['left', 'right'] as const
type Side = (typeof SIDES)[number]

const COMPONENT_DEFAULTS = {
  photoSide: 'left' as Side,
  radius: 330,
  spacing: 14,
  visibleItems: 7,
  snap: true,
  momentum: true,
  edgeFade: true,
  showMarker: true,
}

const DEFAULTS = { ...COMPONENT_DEFAULTS }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'WheelCarouselItem[]',
    description: 'The items, each with an id and a label, plus an optional image and alt.',
  },
  {
    name: 'ref',
    type: 'Ref<WheelCarouselHandle>',
    description:
      'scrollToIndex, next, prev, getSelectedIndex and getSelectedItem, to drive the wheel from outside.',
  },
  {
    name: 'onItemChange',
    type: '(item, index) => void',
    description: 'Called when the selected item changes.',
  },
  {
    name: 'onItemClick',
    type: '(item, index) => void',
    description: 'Called when a label is clicked.',
  },
  {
    name: 'photoSide',
    type: "'left' | 'right'",
    default: "'left'",
    description: 'Which side the photo sits on.',
  },
  {
    name: 'photoWidth',
    type: 'number',
    default: '36',
    description: 'Photo width, in % of the carousel.',
  },
  {
    name: 'photoAspect',
    type: 'string',
    default: "'3/4'",
    description: 'Aspect ratio of the photo.',
  },
  {
    name: 'photoRadius',
    type: 'number',
    default: '16',
    description: 'Photo corner radius, in px.',
  },
  {
    name: 'crossfade',
    type: 'number',
    default: '0.45',
    description: 'Seconds the photo takes to blur across. Off with reduced motion.',
  },
  { name: 'radius', type: 'number', default: '330', description: 'Radius of the arc, in px.' },
  { name: 'spacing', type: 'number', default: '14', description: 'Degrees between two labels.' },
  {
    name: 'visibleItems',
    type: 'number',
    default: '7',
    description: 'Labels on each side of the selected one before they fade out.',
  },
  {
    name: 'apexInset',
    type: 'number',
    default: '20',
    description: "Where the arc's apex sits, in % of the list width.",
  },
  {
    name: 'showMarker',
    type: 'boolean',
    default: 'true',
    description: 'The chevron by the selected label.',
  },
  {
    name: 'scrollSpeed',
    type: 'number',
    default: '0.007',
    description: 'Items per px of mouse wheel.',
  },
  { name: 'dragSpeed', type: 'number', default: '0.016', description: 'Items per px of drag.' },
  {
    name: 'snap',
    type: 'boolean',
    default: 'true',
    description: 'Settle on the nearest item once the wheel stops.',
  },
  {
    name: 'momentum',
    type: 'boolean',
    default: 'true',
    description: 'Keep spinning after a flick. Off with reduced motion.',
  },
  {
    name: 'edgeFade',
    type: 'boolean',
    default: 'true',
    description: 'Fade the labels out at the edges.',
  },
  {
    name: 'edgeFadeSize',
    type: 'number',
    default: '30',
    description: 'Size of the edge fade, in %.',
  },
  {
    name: 'initialIndex',
    type: 'number',
    default: '0',
    description: 'The item selected at first.',
  },
  {
    name: 'itemClassName',
    type: 'string',
    description: 'Classes for every label, such as a font.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function WheelCarouselPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values
  const wheelRef = useRef<WheelCarouselHandle>(null)
  const [label, setLabel] = useState(DEFAULT_WHEEL_ITEMS[0].label)

  const usage = toUsageSnippet({
    component: 'WheelCarousel',
    from: '@/components/ui/wheel-carousel',
    props: { items: { expression: 'items' }, ...options },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / wheel-carousel"
      title="Wheel Carousel"
      description="A photo beside a list of labels laid out on an arc, like a wheel. Scroll, drag or use the arrow keys to spin it; it coasts, settles on the nearest item, and the photo blurs across to match."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Photo side"
            options={SIDES}
            value={options.photoSide}
            onChange={(next) => settings.set('photoSide', next)}
          />
          <DemoSlider
            label="Radius"
            value={options.radius}
            onValueChange={(next) => settings.set('radius', next)}
            min={120}
            max={800}
            step={10}
            unit="px"
          />
          <DemoSlider
            label="Spacing"
            value={options.spacing}
            onValueChange={(next) => settings.set('spacing', next)}
            min={6}
            max={30}
            step={1}
            unit="°"
          />
          <DemoSlider
            label="Visible items"
            value={options.visibleItems}
            onValueChange={(next) => settings.set('visibleItems', next)}
            min={2}
            max={10}
            step={1}
          />
          <DemoSwitch
            label="Snap"
            checked={options.snap}
            onCheckedChange={(next) => settings.set('snap', next)}
          />
          <DemoSwitch
            label="Momentum"
            checked={options.momentum}
            onCheckedChange={(next) => settings.set('momentum', next)}
          />
          <DemoSwitch
            label="Edge fade"
            checked={options.edgeFade}
            onCheckedChange={(next) => settings.set('edgeFade', next)}
          />
          <DemoSwitch
            label="Marker"
            checked={options.showMarker}
            onCheckedChange={(next) => settings.set('showMarker', next)}
          />
          <DemoAction onClick={() => wheelRef.current?.next()}>Next item</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/wheel-carousel/'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-6 py-6">
        <div className="h-[520px] w-full">
          <WheelCarousel
            ref={wheelRef}
            items={DEFAULT_WHEEL_ITEMS}
            aria-label="Places"
            onItemChange={(item) => setLabel(item.label)}
            {...options}
          />
        </div>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {label}
        </p>
      </div>
    </DemoPage>
  )
}
