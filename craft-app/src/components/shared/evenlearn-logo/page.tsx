import { useState, type CSSProperties } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  EvenLearnLogo,
  type EvenLearnLogoLook,
  type EvenLearnLogoVariant,
} from '@/components/ui/evenlearn-logo'

const VARIANTS: readonly EvenLearnLogoVariant[] = ['mark', 'wordmark']
const VARIANT_NAMES: Record<EvenLearnLogoVariant, string> = {
  mark: 'E',
  wordmark: 'E, then name',
}

const LOOKS: readonly EvenLearnLogoLook[] = ['blueprint', 'outline', 'solid']
const LOOK_NAMES: Record<EvenLearnLogoLook, string> = {
  blueprint: 'With lines',
  outline: 'Without lines',
  solid: 'Solid',
}

const DEFAULTS = {
  variant: 'mark' as EvenLearnLogoVariant,
  look: 'blueprint' as EvenLearnLogoLook,
  animated: true,
}

/** Both modes side by side, whatever the mode of the page. */
const MODES = [
  { name: 'Dark', background: '#0b0c0d', foreground: '#fbfcfa' },
  { name: 'Light', background: '#ffffff', foreground: '#0b0c0d' },
] as const

const PROPS: DemoPropDoc[] = [
  {
    name: 'variant',
    type: "'mark' | 'wordmark'",
    default: "'wordmark'",
    description: 'The E alone, or the whole name. Animated, the name begins with the E.',
  },
  {
    name: 'look',
    type: "'solid' | 'outline' | 'blueprint'",
    default: "'solid'",
    description:
      'The plain logo, a drawing with its points, or the drawing with helper lines. Below 32 px use solid.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'false',
    description:
      'Draws the logo once when it comes into view, then it stands still. With reduced motion it is simply there. A new key plays it again.',
  },
  {
    name: 'className',
    type: 'string',
    description:
      'Size it by height, colour it with a text colour. With lines, w-full lets them fill the whole width.',
  },
]

export function EvenLearnLogoPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values
  const [round, setRound] = useState(0)

  return (
    <DemoPage
      eyebrow="ui / evenlearn-logo"
      title="EvenLearn Logo"
      description="The EvenLearn logo as a construction drawing: with helper lines, without them, or solid. It stands still or draws itself, first the E and then the name, and takes its colours from light or dark mode."
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={VARIANTS}
            value={options.variant}
            onChange={(next) => settings.set('variant', next)}
            format={(name) => VARIANT_NAMES[name]}
          />
          <DemoControlGroup
            title="Look"
            options={LOOKS}
            value={options.look}
            onChange={(next) => settings.set('look', next)}
            format={(name) => LOOK_NAMES[name]}
          />
          <DemoSwitch
            label="Animated"
            checked={options.animated}
            onCheckedChange={(next) => settings.set('animated', next)}
          />
          {options.animated && (
            <DemoAction onClick={() => setRound((now) => now + 1)}>Play again</DemoAction>
          )}
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/evenlearn-logo/',
          'src/components/ui/logo-blueprint/logo-blueprint.utils.ts',
          'src/hooks/use-element-size.ts',
        ],
        usage: toUsageSnippet({
          component: 'EvenLearnLogo',
          from: '@/components/ui/evenlearn-logo',
          props: options,
          defaults: { variant: 'wordmark', look: 'solid', animated: false },
        }),
        props: PROPS,
      }}
    >
      <div className="grid w-full md:grid-cols-2">
        {MODES.map(({ name, background, foreground }) => (
          <div
            key={name}
            style={
              { '--background': background, '--foreground': foreground } as CSSProperties
            }
            className="flex h-96 items-center justify-center overflow-hidden bg-background text-foreground"
          >
            <EvenLearnLogo
              // a new key plays the entrance again
              key={`${options.variant}${options.look}${options.animated}${round}`}
              {...options}
              className={options.look === 'blueprint' ? 'size-full' : LOGO_SIZES[options.variant]}
            />
          </div>
        ))}
      </div>
    </DemoPage>
  )
}

const LOGO_SIZES: Record<EvenLearnLogoVariant, string> = { mark: 'h-44', wordmark: 'h-14' }
