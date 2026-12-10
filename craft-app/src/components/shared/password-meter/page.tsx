import { useId, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Input } from '@/components/ui/input'
import { PasswordMeter, type PasswordMeterVariant } from '@/components/ui/password-meter'

const VARIANTS: PasswordMeterVariant[] = ['checklist', 'bars']

const DEFAULTS = { variant: 'checklist' as PasswordMeterVariant, minLength: 8, maxLength: 40 }
const COMPONENT_DEFAULTS = { variant: 'bars', minLength: 8, maxLength: 40 }

const PROPS: DemoPropDoc[] = [
  { name: 'value', type: 'string', description: 'The password to judge, from any field.' },
  {
    name: 'variant',
    type: "'bars' | 'checklist'",
    default: "'bars'",
    description:
      'bars: four strength bars and a word. checklist: a length bar and a tick per rule.',
  },
  {
    name: 'rules',
    type: 'PasswordRule[]',
    default: 'PASSWORD_RULES',
    description: '{ id, label, test } for each line of the checklist.',
  },
  {
    name: 'minLength / maxLength',
    type: 'number',
    default: '8 / 40',
    description: 'The length the checklist asks for.',
  },
  {
    name: 'hint',
    type: 'ReactNode',
    default: "'8+ chars, a number (0–9), a symbol (@&$!#?)'",
    description: 'The rules in words, under the bars.',
  },
  {
    name: 'className',
    type: 'string',
    description:
      'Merged onto the wrapper, with every other div prop. Set --meter-accent on it to recolour the checklist.',
  },
  {
    name: 'checkPassword / scorePassword',
    type: 'functions',
    description:
      'The same checks on their own, to gate a submit button. checkPassword takes the password and { rules, minLength, maxLength } and returns { rules, lengthMet, valid }; scorePassword returns 0–4.',
  },
]

export function PasswordMeterPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { variant, minLength, maxLength } = settings.values
  const [password, setPassword] = useState('Sunset2026')
  const inputId = useId()
  const meterId = `${inputId}-meter`

  const usage = toUsageSnippet({
    component: 'PasswordMeter',
    from: '@/components/ui/password-meter',
    props: { value: { expression: 'password' }, variant, minLength, maxLength },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / password-meter"
      title="Password Meter"
      description="The progress under a password field, on its own, so it can sit below any input. Bars fill from red to green as the password gets stronger; the checklist fills a length bar and ticks each rule as it is met."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Variant"
            options={VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
          />
          <DemoSlider
            label="Min length"
            value={minLength}
            min={4}
            max={16}
            step={1}
            onValueChange={(next) => settings.set('minLength', next)}
          />
          <DemoSlider
            label="Max length"
            value={maxLength}
            min={20}
            max={64}
            step={1}
            onValueChange={(next) => settings.set('maxLength', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/password-meter/'], usage, props: PROPS }}
    >
      <div className="w-full max-w-80">
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium">
          Try a password
        </label>
        <Input
          id={inputId}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={meterId}
          className="mb-5"
        />
        <PasswordMeter
          id={meterId}
          value={password}
          variant={variant}
          minLength={minLength}
          maxLength={maxLength}
        />
      </div>
    </DemoPage>
  )
}
