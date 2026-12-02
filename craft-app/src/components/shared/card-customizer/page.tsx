import { useState } from 'react'

import { DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CARD_COLORS, CardCustomizer } from '@/components/ui/card-customizer'

const DEFAULTS = { name: 'Mara', balance: '€12,480' }

const PROPS: DemoPropDoc[] = [
  { name: 'defaultName', type: 'string', default: "'Mara'", description: 'Nickname on the card; Edit Nickname changes it while the grid is open.' },
  { name: 'balance', type: 'string', default: "'€12,480'", description: 'Balance under the name, shown as given.' },
  { name: 'address', type: 'string', description: 'Text the Copy Address button puts on the clipboard.' },
  { name: 'defaultColor', type: 'string', default: "'#12e84a'", description: 'Colour the card starts with.' },
  { name: 'colors', type: 'CardColor[]', default: '20 colours', description: '{ value, label } for each swatch, five to a row.' },
  { name: 'onSave', type: '({ color, name }) => void', description: 'Called on Save. Escape closes the grid and puts the old colour back.' },
]

export function CardCustomizerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { name, balance } = settings.values
  const [saved, setSaved] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'CardCustomizer',
    from: '@/components/ui/card-customizer',
    props: { defaultName: name, balance, onSave: { expression: 'save' } },
    defaults: { defaultName: 'Mara', balance: '€12,480' },
  })

  return (
    <DemoPage
      eyebrow="ui / card-customizer"
      title="Card Customizer"
      description="A coloured wallet card. Customize opens a grid of swatches under it, the card slides up to make room, and it recolours as you pick. Save keeps the colour and nickname; Escape puts them back. Arrow keys move through the grid."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Nickname" value={name} maxLength={24} onValueChange={(next) => settings.set('name', next)} />
          <DemoTextField label="Balance" value={balance} maxLength={16} onValueChange={(next) => settings.set('balance', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/card-customizer/'], usage, props: PROPS }}
    >
      <div
        data-testid="stage"
        className="flex min-h-[34rem] w-full flex-col items-center justify-center gap-4 rounded-2xl bg-white px-4 py-10"
      >
        <CardCustomizer
          key={name}
          defaultName={name}
          balance={balance}
          onSave={(value) => setSaved(CARD_COLORS.find((entry) => entry.value === value.color)?.label ?? value.color)}
        />
        <p className="m-0 min-h-5 text-sm text-neutral-500" aria-live="polite">
          {saved ? `Saved ${saved}` : null}
        </p>
      </div>
    </DemoPage>
  )
}
