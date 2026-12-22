import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  ContextMeter,
  type ContextMeterStyle,
  type ContextMeterTone,
} from '@/components/ui/context-meter'

const VARIANTS: readonly ContextMeterStyle[] = ['Bar', 'Field']
const TONES: readonly ContextMeterTone[] = ['Colour', 'Mono']
const DEFAULTS = { variant: 'Bar' as ContextMeterStyle, tone: 'Colour' as ContextMeterTone }

const PROPS: DemoPropDoc[] = [
  {
    name: 'kinds',
    type: 'ContextKind[]',
    default: 'DEFAULT_KINDS',
    description: 'What fills the window: id, name, size in thousands of tokens, and hue.',
  },
  {
    name: 'window',
    type: 'number',
    default: '200',
    description: 'The window in thousands of tokens. The field draws a dot per thousand.',
  },
  {
    name: 'compact',
    type: '{ id: string; k: number }',
    default: "{ id: 'chat', k: 30.4 }",
    description: 'Which kind Compact folds, and the size it folds to.',
  },
  {
    name: 'variant',
    type: "'Bar' | 'Field'",
    default: "'Bar'",
    description: 'One stacked bar, or a field of dots.',
  },
  {
    name: 'tone',
    type: "'Colour' | 'Mono'",
    default: "'Colour'",
    description: 'The kinds’ hues, or strengths of the foreground ink.',
  },
  {
    name: 'onCompactChange',
    type: '(compact: boolean) => void',
    description: 'Called each time Compact or Undo is pressed.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function ContextMeterPage() {
  const settings = useDemoSettings(DEFAULTS)

  const usage = toUsageSnippet({
    component: 'ContextMeter',
    from: '@/components/ui/context-meter',
    props: settings.values,
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / context-meter"
      title="Context Meter"
      description="A model's context window as one stacked bar or a field of dots, a dot per thousand tokens. Point at a kind and it lights while the big number rolls to its share. Compact folds the chat down: its dots go out in a ripple and the count rolls down with them."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Style"
            options={VARIANTS}
            value={settings.values.variant}
            onChange={(next) => settings.set('variant', next)}
          />
          <DemoControlGroup
            title="Tone"
            options={TONES}
            value={settings.values.tone}
            onChange={(next) => settings.set('tone', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/context-meter/'], usage, props: PROPS }}
    >
      <ContextMeter {...settings.values} />
    </DemoPage>
  )
}
