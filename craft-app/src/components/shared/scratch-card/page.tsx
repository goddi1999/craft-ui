import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SCRATCH_CARD_TONES, ScratchCard, type ScratchCardTone } from '@/components/ui/scratch-card'

const TONE_NAMES = Object.keys(SCRATCH_CARD_TONES) as ScratchCardTone[]
const SWATCHES = Object.fromEntries(
  TONE_NAMES.map((name) => [name, SCRATCH_CARD_TONES[name].base]),
) as Record<ScratchCardTone, string>

const DEFAULTS = {
  tone: 'blue' as ScratchCardTone,
  code: 'CRAFT-2026',
  threshold: 0.6,
  brush: 30,
  canReset: true,
}

const PROPS: DemoPropDoc[] = [
  { name: 'code', type: 'string', description: 'What is under the foil.' },
  { name: 'brand', type: 'ReactNode', description: 'The name next to the mark.' },
  { name: 'mark', type: 'ReactNode', description: 'Replaces the clover next to the name.' },
  {
    name: 'tone',
    type: 'ScratchCardTone',
    default: "'blue'",
    description: `The colour of the card, one of ${TONE_NAMES.length}: ${TONE_NAMES.join(', ')}.`,
  },
  {
    name: 'threshold',
    type: 'number',
    default: '0.6',
    description: 'How much has to be scratched before the rest goes by itself, 0 to 1.',
  },
  { name: 'brush', type: 'number', default: '30', description: 'Width of the brush, in px.' },
  {
    name: 'canReset',
    type: 'boolean',
    default: 'true',
    description: 'Shows the button that lays the foil on again.',
  },
  {
    name: 'hint / revealedHint',
    type: 'string',
    description: 'The line over the foil, and the one over the code.',
  },
  { name: 'onReveal', type: '() => void', description: 'Called once the code shows.' },
  { name: 'onCopy', type: '(code: string) => void', description: 'Called once it was copied.' },
  { name: '...props', type: "ComponentProps<'div'>", description: 'Any other div attribute.' },
]

export function ScratchCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { code, ...options } = settings.values
  const [copied, setCopied] = useState(false)

  return (
    <DemoPage
      eyebrow="ui / scratch-card"
      title="Scratch Card"
      description="A discount code under foil. Rub it off with a dry brush; when most of it is gone the rest fades by itself, the code sharpens, light runs over the card, and you can copy it. The Reveal button does the same without rubbing."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Card"
            colors={SWATCHES}
            separatorBefore="ink"
            value={options.tone}
            onChange={(next) => settings.set('tone', next)}
          />
          <DemoTextField
            label="Code"
            value={code}
            maxLength={14}
            onValueChange={(next) => settings.set('code', next)}
          />
          <DemoSlider
            label="Brush"
            value={options.brush}
            onValueChange={(next) => settings.set('brush', next)}
            min={14}
            max={50}
            step={2}
            unit="px"
          />
          <DemoSlider
            label="Scratch until"
            value={options.threshold}
            onValueChange={(next) => settings.set('threshold', next)}
            min={0.2}
            max={0.9}
            step={0.05}
          />
          <DemoSwitch
            label="Scratch again"
            checked={options.canReset}
            onCheckedChange={(next) => settings.set('canReset', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/scratch-card/'],
        usage: toUsageSnippet({
          component: 'ScratchCard',
          from: '@/components/ui/scratch-card',
          props: { code, brand: 'Craft UI', ...options },
          defaults: { tone: 'blue', threshold: 0.6, brush: 30, canReset: true },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-2 py-8">
        <ScratchCard code={code} brand="Craft UI" onCopy={() => setCopied(true)} {...options} />
        <p className="text-sm text-muted-foreground">
          {copied ? 'Copied. Paste it at the checkout.' : 'Rub over the grey field.'}
        </p>
      </div>
    </DemoPage>
  )
}
