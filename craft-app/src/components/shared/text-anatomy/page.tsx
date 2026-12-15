import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  DEFAULT_PARTS,
  DEFAULT_TEXT,
  TEXT_ANATOMY_COLORS,
  TextAnatomy,
  type TextAnatomyColor,
} from '@/components/ui/text-anatomy'

const DEFAULTS = { accent: 'indigo' as TextAnatomyColor }

const PROPS: DemoPropDoc[] = [
  { name: 'text', type: 'string', description: 'The line of text.' },
  {
    name: 'parts',
    type: 'TextAnatomyPart[]',
    description:
      'id, label, a lucide icon and match, the stretch of text it stands for. Parts may overlap.',
  },
  {
    name: 'accent',
    type: 'TextAnatomyColor',
    default: "'indigo'",
    description: 'Accent token the picked part is painted in.',
  },
  {
    name: 'active',
    type: 'string | null',
    description: 'Id of the lit part, when controlled; null for none.',
  },
  {
    name: 'onActiveChange',
    type: '(id: string | null) => void',
    description: 'Called on hover and focus, and with null on the way out.',
  },
  {
    name: 'onSelect',
    type: '(part: TextAnatomyPart) => void',
    description: 'Called when an icon is clicked, for example to copy or open it.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function TextAnatomyPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values

  const usage = toUsageSnippet({
    component: 'TextAnatomy',
    from: '@/components/ui/text-anatomy',
    props: { text: DEFAULT_TEXT, parts: { expression: 'parts' }, ...options },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / text-anatomy"
      title="Text Anatomy"

      description="One email address that is also a name, a website and a handle. Hover or focus an icon and its part lights up in a gradient, a dashed bracket slides down to name it, and the rest fades back."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Accent"
            options={TEXT_ANATOMY_COLORS}
            value={options.accent}
            onChange={(next) => settings.set('accent', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/text-anatomy/'], usage, props: PROPS }}
    >
      <TextAnatomy
        text={DEFAULT_TEXT}
        parts={DEFAULT_PARTS}
        className="py-10 max-sm:text-3xl"
        {...options}
      />
    </DemoPage>
  )
}
