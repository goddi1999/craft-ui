import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  CHARGE_COLORS,
  CHARGE_ORIENTATIONS,
  ChargeCard,
  type ChargeColor,
  type ChargeOrientation,
} from '@/components/ui/charge-card'

const DEFAULTS = {
  level: 75,
  charging: true,
  color: 'white' as ChargeColor,
  orientation: 'horizontal' as ChargeOrientation,
}

const PROPS: DemoPropDoc[] = [
  { name: 'level', type: 'number', description: 'Battery level, 0 to 100.' },
  {
    name: 'charging',
    type: 'boolean',
    default: 'true',
    description: 'Lights the bar up and lets the glow breathe.',
  },
  {
    name: 'minutesLeft',
    type: 'number',
    description: 'Minutes until full, shown after the level while charging.',
  },
  {
    name: 'color',
    type: 'ChargeColor',
    default: "'white'",
    description:
      'The light of the bar: plain white, one of the eleven agent bot colours, or an accent token.',
  },
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Lies down and fills to the right, or stands up and fills to the top.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

/** A rough guess for the demo: just under a minute per percent. */
const minutesUntilFull = (level: number) => Math.round((100 - level) * 0.88)

export function ChargeCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values
  const minutesLeft = minutesUntilFull(options.level)

  const usage = toUsageSnippet({
    component: 'ChargeCard',
    from: '@/components/ui/charge-card',
    props: { ...options, minutesLeft },
    defaults: { charging: true, color: 'white', orientation: 'horizontal' },
  })

  return (
    <DemoPage
      eyebrow="ui / charge-card"
      title="Charge Card"
      align="stretch"
      description="A battery widget where the charge is a block of light. The bar follows the level, spills its glow over the dark card and breathes while it is charging. It lies down or stands upright."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Orientation"
            options={CHARGE_ORIENTATIONS}
            value={options.orientation}
            onChange={(next) => settings.set('orientation', next)}
          />
          <DemoSwatches
            label="Light"
            colors={CHARGE_COLORS}
            value={options.color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoSlider
            label="Level"
            value={options.level}
            onValueChange={(next) => settings.set('level', next)}
            min={0}
            max={100}
            step={1}
            unit="%"
          />
          <DemoSwitch
            label="Charging"
            checked={options.charging}
            onCheckedChange={(next) => settings.set('charging', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/charge-card/'], usage, props: PROPS }}
    >
      <div className="flex w-full justify-center py-4">
        <ChargeCard {...options} minutesLeft={minutesLeft} />
      </div>
    </DemoPage>
  )
}
