import { useState } from 'react'

import { DemoSettings, DemoSlider, DemoSwitch, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DrumSlider } from '@/components/ui/drum-slider'

const DEFAULTS = { label: 'Amount', max: 478, step: 1, followThumb: false, showLabel: true }

const PROPS: DemoPropDoc[] = [
  { name: 'value', type: 'number', description: 'Controlled value; pair with onValueChange.' },
  { name: 'defaultValue', type: 'number', default: '42', description: 'Starting value when uncontrolled.' },
  { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'Range and snapping.' },
  { name: 'label', type: 'string', default: "'Amount'", description: 'Text above the track and the accessible name.' },
  { name: 'hideLabel', type: 'boolean', default: 'false', description: 'Hide the visible label; it stays the accessible name.' },
  { name: 'readout', type: "'end' | 'thumb'", default: "'end'", description: 'Drums at the end of the label row, or riding above the thumb.' },
  { name: 'onValueChange', type: '(value: number) => void', description: 'Called with each new snapped value.' },
  { name: 'className', type: 'string', description: 'Merged onto the root; max width 22rem by default.' },
]

export function DrumSliderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { label, max, step, followThumb, showLabel } = settings.values
  const [value, setValue] = useState(42)
  const shown = Math.min(value, max)

  const usage = toUsageSnippet({
    component: 'DrumSlider',
    from: '@/components/ui/drum-slider',
    props: {
      label,
      max,
      step,
      readout: followThumb ? 'thumb' : 'end',
      hideLabel: !showLabel,
      value: { expression: 'value' },
      onValueChange: { expression: 'setValue' },
    },
    defaults: { label: 'Amount', max: 100, step: 1, readout: 'end', hideLabel: false },
  })

  return (
    <DemoPage
      eyebrow="ui / drum-slider"
      title="Drum Slider"
      description="A range slider whose value reads out on 3D drums: every digit sits on its own ten-sided wheel and rolls to the next as you drag, counting up from above and down from below. Drag, click the track, or use the arrow keys, Page Up / Down, Home and End."
      previewClassName="bg-[#0e0e0f] bg-[linear-gradient(rgb(255_255_255/.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.035)_1px,transparent_1px)] bg-[size:48px_48px]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Label" value={label} onValueChange={(next) => settings.set('label', next)} maxLength={16} />
          <DemoSlider label="Max" value={max} min={10} max={9999} step={1} onValueChange={(next) => settings.set('max', next)} />
          <DemoSlider label="Step" value={step} min={1} max={25} step={1} onValueChange={(next) => settings.set('step', next)} />
          <DemoSwitch label="Show label" checked={showLabel} onCheckedChange={(next) => settings.set('showLabel', next)} />
          <DemoSwitch label="Follow thumb" checked={followThumb} onCheckedChange={(next) => settings.set('followThumb', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/drum-slider/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex min-h-64 w-full items-center justify-center px-6 py-16">
        <DrumSlider
          value={shown}
          onValueChange={setValue}
          max={max}
          step={step}
          label={label || 'Amount'}
          hideLabel={!showLabel}
          readout={followThumb ? 'thumb' : 'end'}
        />
      </div>
    </DemoPage>
  )
}
