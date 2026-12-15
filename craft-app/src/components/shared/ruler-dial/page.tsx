import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { RulerDial } from '@/components/ui/ruler-dial'

const DEFAULTS = { max: 60, momentum: 1, disabled: false }

const PROPS: DemoPropDoc[] = [
  { name: 'min', type: 'number', default: '1', description: 'The lowest value.' },
  { name: 'max', type: 'number', default: '60', description: 'The highest value.' },
  { name: 'value', type: 'number', description: 'The picked value, when controlled.' },
  {
    name: 'defaultValue',
    type: 'number',
    default: 'min',
    description: 'The first value, when uncontrolled.',
  },
  {
    name: 'onValueChange',
    type: '(value: number) => void',
    description: 'Called for every tick that passes the needle.',
  },
  {
    name: 'onValueCommit',
    type: '(value: number) => void',
    description: 'Called once the ruler is let go, with the value it settles on.',
  },
  {
    name: 'digits',
    type: 'number',
    default: '2',
    description: 'Least number of digits; shorter values get leading zeros.',
  },
  {
    name: 'momentum',
    type: 'number',
    default: '1',
    description: 'How far a flick carries on, 0 for none.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Fades the ruler and ignores input.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function RulerDialPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values
  const [value, setValue] = useState(12)

  const usage = toUsageSnippet({
    component: 'RulerDial',
    from: '@/components/ui/ruler-dial',
    props: { ...options },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / ruler-dial"
      title="Ruler Dial"

      description="A number picker shaped like a ruler under a fixed needle. Drag or flick it, click a tick or use the arrow keys: the ticks rise towards the needle, and the digits roll and blur as they change."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Max"
            value={options.max}
            onValueChange={(next) => settings.set('max', next)}
            min={10}
            max={200}
            step={5}
          />
          <DemoSlider
            label="Momentum"
            value={options.momentum}
            onValueChange={(next) => settings.set('momentum', next)}
            min={0}
            max={3}
            step={0.1}
          />
          <DemoSwitch
            label="Disabled"
            checked={options.disabled}
            onCheckedChange={(next) => settings.set('disabled', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/ruler-dial/'], usage, props: PROPS }}
    >
      <RulerDial aria-label="Minutes" {...options} value={value} onValueChange={setValue} />
    </DemoPage>
  )
}
