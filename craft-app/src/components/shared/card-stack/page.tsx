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
import { CardStack, DEFAULT_CARDS, type CardStackItem } from '@/components/ui/card-stack'

/** Text cards on theme colours, to show `content` instead of photos. */
const NOTES: CardStackItem[] = [
  ['Ship it', 'Small steps, every day.', 'bg-primary text-primary-foreground'],
  ['Read', 'The Design of Everyday Things', 'bg-secondary text-secondary-foreground'],
  ['Walk', '8,000 steps before lunch', 'bg-accent text-accent-foreground'],
  ['Call mum', 'Sunday, after dinner', 'bg-muted text-foreground'],
  ['Sleep', 'Lights out at 11', 'bg-foreground text-background'],
].map(([title, line, tone], index) => ({
  id: `note-${index}`,
  className: tone,
  content: (
    <div className="flex size-full flex-col justify-end gap-1 p-6">
      <p className="text-2xl font-semibold tracking-tight">{title}</p>
      <p className="text-sm opacity-75">{line}</p>
    </div>
  ),
}))

const DECKS = { Photos: DEFAULT_CARDS, Notes: NOTES } as const
type Deck = keyof typeof DECKS

const DEFAULTS = {
  deck: 'Photos' as Deck,
  sensitivity: 180,
  fan: 4,
  tilt: 60,
  maxVisible: 5,
  randomRotation: true,
  sendToBackOnClick: true,
  arrowKeys: true,
}

const COMPONENT_DEFAULTS = {
  sensitivity: 180,
  fan: 4,
  tilt: 60,
  maxVisible: 5,
  randomRotation: true,
  sendToBackOnClick: true,
  arrowKeys: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'CardStackItem[]',
    description:
      'The cards, last on top. Each has an id, plus an image (with alt) or any content, and its own className.',
  },
  {
    name: 'onSwipe',
    type: '(item, index) => void',
    description:
      'Called when a card goes to the back, by drag, click, Enter, or the right or down key, with its place in items.',
  },
  {
    name: 'sensitivity',
    type: 'number',
    default: '180',
    description: 'Px of drag that sends the top card to the back; a shorter drag springs home.',
  },
  {
    name: 'fan',
    type: 'number',
    default: '4',
    description: 'Degrees each card below the top one turns, so the stack fans out.',
  },
  {
    name: 'tilt',
    type: 'number',
    default: '60',
    description:
      'Degrees the top card tilts in 3D at full drag. 0 keeps it flat. Off with reduced motion.',
  },
  {
    name: 'randomRotation',
    type: 'boolean',
    default: 'true',
    description:
      'Each card leans its own way, worked out from its id so it never jumps between renders.',
  },
  {
    name: 'sendToBackOnClick',
    type: 'boolean',
    default: 'true',
    description: 'A click, Enter or Space on the top card sends it to the back too.',
  },
  {
    name: 'arrowKeys',
    type: 'boolean',
    default: 'true',
    description:
      'Right and down go to the next card, left and up back to the one before. It works while the stack has the focus or the pointer is over it.',
  },
  { name: 'maxVisible', type: 'number', default: '5', description: 'How many cards show at once.' },
  {
    name: 'cardWidth',
    type: 'number | string',
    default: '300',
    description: 'Card width, in px or any CSS length.',
  },
  {
    name: 'cardHeight',
    type: 'number | string',
    description: 'Card height. Matches the width when left out.',
  },
  { name: 'cardClassName', type: 'string', description: 'Classes for every card.' },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function CardStackPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { deck, ...options } = settings.values
  const [sent, setSent] = useState(0)
  // a new key deals the deck again
  const [round, setRound] = useState(0)

  const handleReset = () => {
    setRound((current) => current + 1)
    setSent(0)
  }

  const usage = toUsageSnippet({
    component: 'CardStack',
    from: '@/components/ui/card-stack',
    props: { items: { expression: 'cards' }, ...options },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / card-stack"
      title="Card Stack"
      description="A fanned stack of cards. Drag the top one and it tilts towards your pointer in 3D; let go far enough, click it, or press Enter, and it slides to the back while the others move up. The arrow keys go through the cards in both directions."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Cards"
            options={Object.keys(DECKS) as Deck[]}
            value={deck}
            onChange={(next) => settings.set('deck', next)}
          />
          <DemoSlider
            label="Sensitivity"
            value={options.sensitivity}
            onValueChange={(next) => settings.set('sensitivity', next)}
            min={60}
            max={300}
            step={10}
            unit="px"
          />
          <DemoSlider
            label="Fan"
            value={options.fan}
            onValueChange={(next) => settings.set('fan', next)}
            min={0}
            max={12}
            step={1}
            unit="°"
          />
          <DemoSlider
            label="Tilt"
            value={options.tilt}
            onValueChange={(next) => settings.set('tilt', next)}
            min={0}
            max={80}
            step={5}
            unit="°"
          />
          <DemoSlider
            label="Visible"
            value={options.maxVisible}
            onValueChange={(next) => settings.set('maxVisible', next)}
            min={1}
            max={5}
            step={1}
          />
          <DemoSwitch
            label="Random lean"
            checked={options.randomRotation}
            onCheckedChange={(next) => settings.set('randomRotation', next)}
          />
          <DemoSwitch
            label="Click to send back"
            checked={options.sendToBackOnClick}
            onCheckedChange={(next) => settings.set('sendToBackOnClick', next)}
          />
          <DemoSwitch
            label="Arrow keys"
            checked={options.arrowKeys}
            onCheckedChange={(next) => settings.set('arrowKeys', next)}
          />
          <DemoAction onClick={handleReset}>Deal again</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/card-stack/'], usage, props: PROPS }}
    >
      <div className="flex flex-col items-center gap-10 py-6">
        <CardStack
          key={`${deck}-${round}`}
          items={DECKS[deck]}
          onSwipe={() => setSent((count) => count + 1)}
          {...options}
        />
        <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {sent === 0
            ? 'Drag or click the top card, or use the arrow keys.'
            : `${sent} sent to the back`}
        </p>
      </div>
    </DemoPage>
  )
}
