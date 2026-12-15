import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DEFAULT_PHOTOS, PhotoFan } from '@/components/ui/photo-fan'

const DEFAULTS = { cardWidth: 256, turn: 52, spread: 0.31, zoom: 1.2, open: false }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'PhotoFanItem[]',
    description: 'id, src, alt and label for each photo, front one first.',
  },
  {
    name: 'cardWidth',
    type: 'number',
    default: '256',
    description: 'Px width of a photo; the whole fan scales with it.',
  },
  {
    name: 'turn',
    type: 'number',
    default: '52',
    description: 'Degrees the photos turn when the stack opens.',
  },
  {
    name: 'spread',
    type: 'number',
    default: '0.31',
    description: 'Gap between two open photos, as a share of their width.',
  },
  {
    name: 'zoom',
    type: 'number',
    default: '1.2',
    description: 'How much the stack grows with the pointer on the stage.',
  },
  {
    name: 'open',
    type: 'boolean',
    default: 'false',
    description: 'Keeps the fan open without a pointer.',
  },
  {
    name: 'onSelect',
    type: '(item: PhotoFanItem, index: number) => void',
    description: 'Called when a photo is clicked.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function PhotoFanPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values

  const usage = toUsageSnippet({
    component: 'PhotoFan',
    from: '@/components/ui/photo-fan',
    props: { items: { expression: 'photos' }, ...options },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / photo-fan"
      title="Photo Fan"
      align="stretch"
      description="A closed stack of photos that opens in 3D. Bring the pointer near and the stack grows, reach it and the photos turn side-on and deal out, reach a photo and it lifts with its label."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Turn"
            value={options.turn}
            onValueChange={(next) => settings.set('turn', next)}
            min={0}
            max={75}
            step={1}
            unit="°"
          />
          <DemoSlider
            label="Spread"
            value={options.spread}
            onValueChange={(next) => settings.set('spread', next)}
            min={0.1}
            max={0.8}
            step={0.01}
          />
          <DemoSlider
            label="Zoom"
            value={options.zoom}
            onValueChange={(next) => settings.set('zoom', next)}
            min={1}
            max={1.4}
            step={0.05}
          />
          <DemoSlider
            label="Photo width"
            value={options.cardWidth}
            onValueChange={(next) => settings.set('cardWidth', next)}
            min={140}
            max={300}
            step={4}
            unit="px"
          />
          <DemoSwitch
            label="Keep open"
            checked={options.open}
            onCheckedChange={(next) => settings.set('open', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/photo-fan/'], usage, props: PROPS }}
    >
      <PhotoFan items={DEFAULT_PHOTOS} className="w-full" {...options} />
    </DemoPage>
  )
}
