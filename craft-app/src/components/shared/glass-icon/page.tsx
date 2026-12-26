import {
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GLASS_ICON_NAMES, GlassIcon } from '@/components/ui/glass-icon'
import { PALETTE } from '@/lib/colors'

const COLORS = {
  apricot: '#ffb157',
  red: PALETTE.red,
  green: PALETTE.green,
  turquoise: PALETTE.turquoise,
  blue: PALETTE.blue,
  purple: PALETTE.purple,
  pink: PALETTE.pink,
} as const

const SLIDERS = [
  { name: 'x', label: 'Glow x', min: -8, max: 8, step: 0.5 },
  { name: 'y', label: 'Glow y', min: -8, max: 8, step: 0.5 },
  { name: 'blur', label: 'Blur', min: 0, max: 6, step: 0.5 },
  { name: 'glow', label: 'Glow', min: 0, max: 1, step: 0.05 },
] as const

const DEFAULTS = {
  color: 'apricot' as keyof typeof COLORS,
  x: 0,
  y: 1,
  blur: 3,
  glow: 0.6,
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
    name: 'x, y',
    type: 'number',
    default: '0, 1',
    description: 'Moves the glow right and down, in units of the 48-wide icon.',
  },
  {
    name: 'blur',
    type: 'number',
    default: '3',
    description: 'How frosted the glass is: how far the colour behind it spreads.',
  },
  {
    name: 'glow',
    type: 'number',
    default: '0.6',
    description: 'How strongly the colour lights up the glass and the space around it, 0 to 1.',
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
  const icon = { ...values, color: COLORS[values.color] }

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
          {SLIDERS.map(({ name, ...slider }) => (
            <DemoSlider
              key={name}
              {...slider}
              value={values[name]}
              onValueChange={(next) => set(name, next)}
            />
          ))}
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
          defaults: { ...DEFAULTS, color: COLORS.apricot },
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
