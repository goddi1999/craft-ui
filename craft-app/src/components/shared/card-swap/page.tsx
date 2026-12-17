import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CardSwap, type CardSwapItem } from '@/components/ui/card-swap'

const CARDS: CardSwapItem[] = [
  { id: 'peaks', title: 'Peaks', image: '/lightbox/3-640w.webp' },
  { id: 'bridge', title: 'Bridge', image: '/lightbox/7-640w.webp' },
  { id: 'bay', title: 'Bay', image: '/lightbox/1-640w.webp' },
  { id: 'grove', title: 'Grove', image: '/lightbox/2-640w.webp' },
]

const DEFAULTS = { auto: false, every: 4, maxVisible: 4 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'CardSwapItem[]',
    description: '{ id, title, image } for each card, the front one first.',
  },
  {
    name: 'auto',
    type: 'boolean',
    default: 'false',
    description:
      'Swaps by itself. Waits while a pointer or the focus is on the stack, and stays off with reduced motion.',
  },
  {
    name: 'every',
    type: 'number',
    default: '4',
    description: 'Seconds between two swaps while auto is on, 1.5 or more.',
  },
  { name: 'maxVisible', type: 'number', default: '4', description: 'How many cards show at once.' },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function CardSwapPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values

  const usage = toUsageSnippet({
    component: 'CardSwap',
    from: '@/components/ui/card-swap',
    props: { items: { expression: 'cards' }, ...options },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / card-swap"
      title="Card Swap"
      description="A slanted stack of photo cards in depth. Press the front card, or drag and fling it, and it travels to the back behind the others while they step forward. It can also swap by itself."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Auto"
            checked={options.auto}
            onCheckedChange={(next) => settings.set('auto', next)}
          />
          {options.auto && (
            <DemoSlider
              label="Every"
              value={options.every}
              onValueChange={(next) => settings.set('every', next)}
              min={1.5}
              max={8}
              step={0.5}
              unit="s"
            />
          )}
          <DemoSlider
            label="Visible"
            value={options.maxVisible}
            onValueChange={(next) => settings.set('maxVisible', next)}
            min={1}
            max={4}
            step={1}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/card-swap/'], usage, props: PROPS }}
    >
      <div className="flex w-full justify-center py-4">
        <CardSwap items={CARDS} aria-label="Photos" {...options} />
      </div>
    </DemoPage>
  )
}
