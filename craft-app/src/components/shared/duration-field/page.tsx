import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DurationField } from '@/components/ui/duration-field'

const ACCENTS = {
  blue: '#3b7bea',
  violet: '#7c5cf0',
  green: '#1f9d63',
  orange: '#e0691a',
  pink: '#d9478f',
} as const
type AccentName = keyof typeof ACCENTS

const DEFAULTS = {
  accent: 'blue' as AccentName,
  step: 5,
  maxHours: 9,
  showPresets: true,
  disabled: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'label',
    type: 'string',
    default: "'Duration'",
    description: 'What the time is for, for screen readers.',
  },
  {
    name: 'value / defaultValue',
    type: 'number',
    default: '90',
    description: 'The time in minutes, held by you or by the field.',
  },
  {
    name: 'onValueChange',
    type: '(minutes: number) => void',
    description: 'Called for each new time, also while a column rolls.',
  },
  {
    name: 'step',
    type: 'number',
    default: '5',
    description: 'Minutes for the two buttons, the arrow keys and one row of the column.',
  },
  { name: 'maxHours', type: 'number', default: '9', description: 'The longest time.' },
  {
    name: 'presets',
    type: 'number[]',
    default: '[15, 30, 45, 60, 120]',
    description: 'Times to pick below, in minutes. An empty list leaves the row out.',
  },
  {
    name: 'accent',
    type: 'string',
    default: "'#3b7bea'",
    description: 'Colour of the ring, the caret and the active unit.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Shows it, but locked.' },
  { name: 'name', type: 'string', description: 'Sends the minutes with a form.' },
  { name: '...props', type: "ComponentProps<'div'>", description: 'Any other div attribute.' },
]

export function DurationFieldPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { accent, step, maxHours, showPresets, disabled } = settings.values
  const [minutes, setMinutes] = useState(90)
  const presets = showPresets ? undefined : []

  return (
    <DemoPage
      eyebrow="ui / duration-field"
      title="Duration Field"
      description="Hours and minutes in one pill. Press a unit to type, or pull it up and down: it opens into a small column that rolls under the pointer, with the values before and after peeking around the current one."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Accent"
            colors={ACCENTS}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSlider
            label="Step"
            value={step}
            onValueChange={(next) => settings.set('step', next)}
            min={1}
            max={15}
            step={1}
            unit="min"
          />
          <DemoSlider
            label="Longest"
            value={maxHours}
            onValueChange={(next) => settings.set('maxHours', next)}
            min={1}
            max={24}
            step={1}
            unit="h"
          />
          <DemoSwitch
            label="Presets"
            checked={showPresets}
            onCheckedChange={(next) => settings.set('showPresets', next)}
          />
          <DemoSwitch
            label="Disabled"
            checked={disabled}
            onCheckedChange={(next) => settings.set('disabled', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/duration-field/'],
        usage: toUsageSnippet({
          component: 'DurationField',
          from: '@/components/ui/duration-field',
          props: { defaultValue: 90, step, maxHours, accent: ACCENTS[accent], disabled },
          defaults: { step: 5, maxHours: 9, accent: ACCENTS.blue, disabled: false },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full justify-center py-20">
        <DurationField
          label="Length of the session"
          value={minutes}
          onValueChange={setMinutes}
          step={step}
          maxHours={maxHours}
          presets={presets}
          accent={ACCENTS[accent]}
          disabled={disabled}
        />
      </div>
    </DemoPage>
  )
}
