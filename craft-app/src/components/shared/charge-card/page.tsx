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
import { LEVEL_SCALES, type LevelScale } from '@/lib/rating-scale'

const DEFAULTS = {
  level: 75,
  charging: true,
  color: 'white' as ChargeColor,
  orientation: 'horizontal' as ChargeOrientation,
  scale: 'percent' as LevelScale,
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
      'The light of the bar: plain white, any agent bot colour (all of them, taken from the bot), or the violet accent.',
  },
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Lies down and fills to the right, or stands up and fills to the top.',
  },
  {
    name: 'scale',
    type: "'percent' | 'rating'",
    default: "'percent'",
    description:
      'Marks 0, 50 and 100, or names the four bands Again, Hard, Good and Easy and lights up the one the level is in.',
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
    defaults: { charging: true, color: 'white', orientation: 'horizontal', scale: 'percent' },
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
          <DemoControlGroup
            title="Scale"
            options={LEVEL_SCALES}
            value={options.scale}
            onChange={(next) => settings.set('scale', next)}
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
