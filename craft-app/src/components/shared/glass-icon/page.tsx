import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GLASS_ICON_NAMES, GlassIcon } from '@/components/ui/glass-icon'

const COLORS = {
  apricot: '#ffb157',
  red: '#e8483f',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
} as const

const BLURS = ['1', '2', '3'] as const

const DEFAULTS = {
  color: 'apricot' as keyof typeof COLORS,
  blur: '2' as (typeof BLURS)[number],
  active: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'name',
    type: GLASS_ICON_NAMES.map((name) => `'${name}'`).join(' | '),
    description: 'Which icon to draw.',
  },
  {
    name: 'color',
    type: 'string',
    default: "'#ffb157'",
    description: 'Any CSS colour, for the solid shape.',
  },
  {
    name: 'blur',
    type: 'number',
    default: '2',
    description: 'How soft the colour shows through the glass.',
  },
  { name: 'active', type: 'boolean', default: 'false', description: 'Holds the hover position.' },
  {
    name: 'label',
    type: 'string',
    description: 'Read out by screen readers. Without it the icon is decoration.',
  },
]

export function GlassIconPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings
  const icon = { color: COLORS[values.color], blur: Number(values.blur), active: values.active }

  return (
    <DemoPage
      eyebrow="ui / glass-icon"
      title="Glass Icon"
      description="Fourteen two-tone icons: a solid shape behind a pane of frosted glass. Hover one and the shape slides behind the glass, with its soft glow."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Color"
            colors={COLORS}
            value={values.color}
            onChange={(next) => set('color', next)}
          />
          <DemoControlGroup
            title="Blur"
            options={BLURS}
            value={values.blur}
            onChange={(next) => set('blur', next)}
          />
          <DemoSwitch
            label="Hold the hover position"
            checked={values.active}
            onCheckedChange={(next) => set('active', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/glass-icon/'],
        usage: toUsageSnippet({
          component: 'GlassIcon',
          from: '@/components/ui/glass-icon',
          props: { name: 'mail', ...icon },
          defaults: { color: COLORS.apricot, blur: 2, active: false },
        }),
        props: PROPS,
      }}
    >
      <ul className="grid w-full max-w-2xl grid-cols-2 gap-x-4 gap-y-10 py-6 min-[26rem]:grid-cols-3 sm:grid-cols-5">
        {GLASS_ICON_NAMES.map((name) => (
          <li key={name} className="glass-icon-group flex flex-col items-center gap-4">
            <GlassIcon name={name} {...icon} className="size-18" />
            <span className="text-sm text-muted-foreground capitalize">
              {name.replace('-', ' ')}
            </span>
          </li>
        ))}
      </ul>
    </DemoPage>
  )
}
