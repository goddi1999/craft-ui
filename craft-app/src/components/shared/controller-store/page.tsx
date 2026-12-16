import { useTheme } from 'next-themes'

import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ControllerShop, ControllerStory } from '@/components/ui/controller-store'

const SHOWN = ['Both', 'Shop', 'Story'] as const

const DEFAULTS: { shown: (typeof SHOWN)[number] } = { shown: 'Both' }

const PROPS: DemoPropDoc[] = [
  {
    name: 'theme, defaultTheme',
    type: "'light' | 'dark'",
    default: "–, 'light'",
    description: 'Both. Control the appearance, or only set where it starts.',
  },
  {
    name: 'onThemeChange',
    type: '(theme) => void',
    description: 'Both. Called when the switch in the phone is pressed.',
  },
  {
    name: 'products',
    type: 'StoreProduct[]',
    description: 'ControllerShop. Name, tagline, description, price and finish of each card.',
  },
  {
    name: 'onAddToCart',
    type: '(product, finish) => void',
    description: 'ControllerShop. Called with the colour that was chosen.',
  },
  {
    name: 'name, platform, price',
    type: 'string',
    description: 'ControllerStory. The vertical title, the line above it, and the price.',
  },
  {
    name: 'sections',
    type: 'StorySection[]',
    description: 'ControllerStory. The text, each part with an optional title.',
  },
  { name: 'onBuy', type: '() => void', description: 'ControllerStory. Called by Buy now.' },
]

export function ControllerStorePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { shown } = settings.values
  const { resolvedTheme } = useTheme()
  // the phones start in the page's theme and follow it; their own switch changes only the phone
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light'

  return (
    <DemoPage
      eyebrow="ui / controller-store"
      title="Controller Store"
      description="Two phone screens around the live 3D controller. Open a card and the model lifts out of it; scroll the story and it shrinks into the header. Drag a model to turn it, and press the sun or moon for dark mode."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={SHOWN}
            value={shown}
            onChange={(next) => settings.set('shown', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/controller-store/',
          'src/components/ui/controller-blueprint/',
          'src/components/ui/theme-switch/',
        ],
        usage: toUsageSnippet({
          component: shown === 'Story' ? 'ControllerStory' : 'ControllerShop',
          from: '@/components/ui/controller-store',
          props: {},
          defaults: {},
        }),
        props: PROPS,
      }}
    >
      <div className="flex flex-wrap items-center justify-center gap-10 py-6">
        {shown !== 'Story' ? <ControllerShop key={`shop-${theme}`} defaultTheme={theme} /> : null}
        {shown !== 'Shop' ? <ControllerStory key={`story-${theme}`} defaultTheme={theme} /> : null}
      </div>
    </DemoPage>
  )
}
