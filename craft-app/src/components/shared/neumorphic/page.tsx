import { Bell, Heart, Mail, Moon, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { DemoSettings, DemoSwatches, useDemoSettings } from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  NEU_ACCENTS,
  NeuButton,
  NeuCard,
  NeuCollapse,
  NeuInput,
  NeuSubtitle,
  NeuSurface,
  NeuText,
  NeuTitle,
  type NeuAccent,
} from '@/components/ui/neumorphic'

const DEFAULTS = { accent: 'iris' as NeuAccent }

const TOGGLES = [
  { name: 'Notifications', Icon: Bell },
  { name: 'Favourite', Icon: Heart },
  { name: 'Quiet hours', Icon: Moon },
] as const

const QUESTIONS = [
  {
    title: 'Why does everything share one colour?',
    text: 'The shapes are made of light and shadow only. On another colour the two shadows would show as a glow, and the illusion would be gone.',
  },
  {
    title: 'What happens when I press a button?',
    text: 'Its outer shadows shrink to nothing while the same two grow inside it, so it sinks into the surface.',
  },
] as const

const USAGE = `import { NeuButton, NeuCard, NeuInput, NeuSurface, NeuTitle } from '@/components/ui/neumorphic'

<NeuSurface accent="iris" className="p-10">
  <NeuCard>
    <NeuTitle>Stay in touch</NeuTitle>
    <NeuInput label="Email" type="email" />
    <NeuButton variant="accent">Sign up</NeuButton>
  </NeuCard>
</NeuSurface>`

const PROPS: DemoPropDoc[] = [
  {
    name: 'NeuSurface accent',
    type: Object.keys(NEU_ACCENTS)
      .map((name) => `'${name}'`)
      .join(' | '),
    default: "'iris'",
    description: 'Colour of accent buttons, subtitles and focus rings. Every part stands on it.',
  },
  {
    name: 'NeuCard variant',
    type: "'raised' | 'inset'",
    default: "'raised'",
    description: 'Stands out of the surface, or is a hollow in it.',
  },
  {
    name: 'NeuTitle embossed',
    type: 'boolean',
    default: 'false',
    description: 'Letters shaped by shadows alone, for large decorative words.',
  },
  {
    name: 'NeuButton variant',
    type: "'surface' | 'accent'",
    default: "'surface'",
    description: 'With `aria-pressed` the button stays down, as a toggle.',
  },
  {
    name: 'NeuButton size',
    type: "'default' | 'sm' | 'icon'",
    default: "'default'",
    description: 'Height of the button; `icon` is square.',
  },
  {
    name: 'NeuInput label, hint, error, icon',
    type: 'ReactNode',
    description: 'The parts around the field. An error replaces the hint and is read out.',
  },
  {
    name: 'NeuCollapse title',
    type: 'ReactNode',
    description: 'The line that stays. `open`, `defaultOpen` and `onOpenChange` work as in Radix.',
  },
]

function SignUpCard() {
  const [error, setError] = useState<string>()
  const [sentTo, setSentTo] = useState<string>()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    const valid = /^\S+@\S+\.\S+$/.test(email)
    setError(valid ? undefined : 'Enter an email address, like ada@example.com.')
    setSentTo(valid ? email : undefined)
  }

  return (
    <NeuCard className="flex flex-col gap-6 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <NeuSubtitle>Newsletter</NeuSubtitle>
        <NeuTitle>Stay in touch</NeuTitle>
        <NeuText>One short letter a month about interfaces, light and shadow.</NeuText>
      </div>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <NeuInput
          label="Name"
          name="name"
          autoComplete="off"
          placeholder="Ada Lovelace"
          icon={<User aria-hidden />}
        />
        <NeuInput
          label="Email"
          name="email"
          type="email"
          autoComplete="off"
          placeholder="ada@example.com"
          hint={sentTo ? `Thanks! The next letter goes to ${sentTo}.` : 'No spam, ever.'}
          error={error}
          icon={<Mail aria-hidden />}
        />
        <NeuButton type="submit" variant="accent" className="mt-1 w-full">
          Sign up
        </NeuButton>
      </form>
    </NeuCard>
  )
}

function ToggleRow() {
  const [on, setOn] = useState<readonly string[]>(['Favourite'])
  const toggle = (name: string) =>
    setOn((names) => (names.includes(name) ? names.filter((n) => n !== name) : [...names, name]))

  return (
    <div className="flex flex-wrap items-center gap-5">
      {TOGGLES.map(({ name, Icon }) => (
        <NeuButton
          key={name}
          size="icon"
          aria-label={name}
          aria-pressed={on.includes(name)}
          onClick={() => toggle(name)}
        >
          <Icon aria-hidden />
        </NeuButton>
      ))}
      <NeuButton>Surface</NeuButton>
    </div>
  )
}

export function NeumorphicPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings

  return (
    <DemoPage
      eyebrow="ui / neumorphic"
      title="Neumorphic"
      description="A small kit pressed out of one soft surface: card, title, subtitle, text, button, form input and collapse. Buttons sink in when you hold them."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Accent"
            colors={NEU_ACCENTS}
            value={values.accent}
            onChange={(next) => set('accent', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/neumorphic/'], usage: USAGE, props: PROPS }}
    >
      <NeuSurface
        accent={values.accent}
        className="@container flex w-full items-center justify-center px-5 py-12 sm:px-10"
      >
        <div className="grid w-full max-w-md gap-10 @3xl:max-w-4xl @3xl:grid-cols-2 @3xl:items-center">
          <SignUpCard />
          <div className="flex flex-col gap-8">
            <NeuTitle asChild embossed className="select-none">
              <p aria-hidden>Soft</p>
            </NeuTitle>
            <ToggleRow />
            <div className="flex flex-col gap-5">
              {QUESTIONS.map(({ title, text }, i) => (
                <NeuCollapse key={title} title={title} defaultOpen={i === 0}>
                  {text}
                </NeuCollapse>
              ))}
            </div>
          </div>
        </div>
      </NeuSurface>
    </DemoPage>
  )
}
