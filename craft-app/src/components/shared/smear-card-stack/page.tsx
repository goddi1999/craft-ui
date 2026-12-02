import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SmearCardStack, type SmearCardStackItem } from '@/components/ui/smear-card-stack'

const ITEMS: SmearCardStackItem[] = Array.from({ length: 12 }, (_, index) => ({
  id: `card-${index}`,
  label: `Card ${index}`,
  content: (
    <span className="text-[13cqw] font-semibold tabular-nums tracking-tight">{index}</span>
  ),
}))

const DEFAULTS = { smear: true, trailStretch: 0.7, threshold: 90 }

const PROPS: DemoPropDoc[] = [
  { name: 'items', type: 'SmearCardStackItem[]', description: '{ id, content, label?, color? } for each card, first on top. The stack loops.' },
  { name: 'onSwipe', type: '(item, direction) => void', description: 'Called when a card is sent off, by swipe, tap or arrow key.' },
  { name: 'threshold', type: 'number', default: '90', description: 'Px of sideways drag that sends a card off; a fast flick sends it sooner.' },
  { name: 'smear', type: 'boolean', default: 'true', description: 'Stretch the card into a rainbow smear on a vertical pull.' },
  { name: 'trailStretch', type: 'number', default: '0.7', description: 'How far the smear reaches past the resting place, as a share of the pull.' },
  { name: 'label', type: 'string', default: "'Card stack'", description: 'Accessible name of the stack.' },
  { name: 'className', type: 'string', description: 'Merged onto the stack. Set a width; the card keeps a 3:4 shape.' },
]

export function SmearCardStackPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { smear, trailStretch, threshold } = settings.values
  const [sent, setSent] = useState(0)

  const usage = toUsageSnippet({
    component: 'SmearCardStack',
    from: '@/components/ui/smear-card-stack',
    props: { items: { expression: 'cards' }, smear, trailStretch, threshold },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / smear-card-stack"
      title="Smear Card Stack"
      description="A looping stack of face-down cards. Swipe or tap the top card and it flies off on a spring while the next one flips over; pull it up or down and it stretches into a rainbow smear that springs back when you let go. Arrow keys work too."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch label="Rainbow smear" checked={smear} onCheckedChange={(next) => settings.set('smear', next)} />
          <DemoSlider label="Smear length" value={trailStretch} min={0} max={1.5} step={0.05} onValueChange={(next) => settings.set('trailStretch', next)} />
          <DemoSlider label="Throw threshold" value={threshold} min={40} max={180} step={5} unit="px" onValueChange={(next) => settings.set('threshold', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/smear-card-stack/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-4">
        <div className="grid h-[30rem] w-[19rem] place-items-center overflow-hidden rounded-[2rem] bg-[#e6e6e6] shadow-[0_0_0_1px_rgb(0_0_0/.06)]">
          <SmearCardStack
            items={ITEMS}
            smear={smear}
            trailStretch={trailStretch}
            threshold={threshold}
            onSwipe={() => setSent((count) => count + 1)}
            className="w-[11.5rem]"
          />
        </div>
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {sent ? `${sent} sent off` : 'Swipe or tap the card · pull it down to smear'}
        </p>
      </div>
    </DemoPage>
  )
}
