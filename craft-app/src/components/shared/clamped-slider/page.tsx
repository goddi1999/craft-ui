import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ClampedSlider } from '@/components/ui/clamped-slider'

const RANGES = {
  Days: { label: 'Keep files for', min: 2, max: 7, step: 1, unit: 'days', start: 2, minPill: 96 },
  Minutes: { label: 'Study break', min: 5, max: 60, step: 5, unit: 'min', start: 15, minPill: 100 },
  Litres: { label: 'Water', min: 0.5, max: 3, step: 0.5, unit: 'l', start: 1.5, minPill: 82 },
} as const
type RangeName = keyof typeof RANGES

const DEFAULTS = { range: 'Days' as RangeName, width: 320, disabled: false }

const PROPS: DemoPropDoc[] = [
  { name: 'label', type: 'string', description: 'What it sets, for screen readers.' },
  {
    name: 'value / defaultValue',
    type: 'number',
    description: 'The value, held by you or by the slider.',
  },
  {
    name: 'onValueChange',
    type: '(value: number) => void',
    description: 'Called for each new step, also while dragging.',
  },
  { name: 'min', type: 'number', default: '0', description: 'The value of the short pill.' },
  { name: 'max', type: 'number', default: '10', description: 'The value of the full pill.' },
  { name: 'step', type: 'number', default: '1', description: 'The distance between two values.' },
  { name: 'unit', type: 'string', description: 'The word after the number.' },
  {
    name: 'minPill',
    type: 'number',
    default: '96',
    description: 'Width of the pill at min, in px. It never gets shorter, so its text always fits.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Shows it, but locked.' },
  { name: 'name', type: 'string', description: 'Sends the value with a form.' },
  { name: '...props', type: "ComponentProps<'div'>", description: 'Any other div attribute.' },
]

export function ClampedSliderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { range, width, disabled } = settings.values
  const { start, ...options } = RANGES[range]
  const [values, setValues] = useState<Partial<Record<RangeName, number>>>({})

  return (
    <DemoPage
      eyebrow="ui / clamped-slider"
      title="Clamped Slider"
      description="A slider whose pill carries its own value. Drag it and the pill grows up to the end of the range, the number rolls from step to step, and the end label fades away beneath it. It never gets shorter than its text."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Range"
            options={Object.keys(RANGES) as RangeName[]}
            value={range}
            onChange={(next) => settings.set('range', next)}
          />
          <DemoSlider
            label="Width"
            value={width}
            onValueChange={(next) => settings.set('width', next)}
            min={220}
            max={480}
            step={10}
            unit="px"
          />
          <DemoSwitch
            label="Disabled"
            checked={disabled}
            onCheckedChange={(next) => settings.set('disabled', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/clamped-slider/'],
        usage: toUsageSnippet({
          component: 'ClampedSlider',
          from: '@/components/ui/clamped-slider',
          props: { ...options, defaultValue: start, disabled },
          defaults: { min: 0, max: 10, step: 1, minPill: 96, disabled: false },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-3 py-16">
        <ClampedSlider
          key={range}
          {...options}
          value={values[range] ?? start}
          onValueChange={(next) => setValues((current) => ({ ...current, [range]: next }))}
          disabled={disabled}
          style={{ maxWidth: width }}
        />
        <p className="text-sm text-muted-foreground">{options.label}</p>
      </div>
    </DemoPage>
  )
}
