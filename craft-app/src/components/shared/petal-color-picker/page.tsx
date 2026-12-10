import { Folder, Trash2 } from 'lucide-react'
import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  CENTER_COLOR,
  INNER_COLORS,
  OUTER_COLORS,
  PetalColorPicker,
  PetalToolbar,
  PetalToolbarButton,
  type PetalColorPickerVariant,
} from '@/components/ui/petal-color-picker'

const VARIANTS: PetalColorPickerVariant[] = ['dock', 'drop', 'wheel']

const DEFAULTS = { variant: 'dock' as PetalColorPickerVariant, size: 176, startOpen: true }

const ALL = [CENTER_COLOR, ...INNER_COLORS, ...OUTER_COLORS]

const PROPS: DemoPropDoc[] = [
  {
    name: 'variant',
    type: "'dock' | 'drop' | 'wheel'",
    default: "'dock'",
    description:
      'dock: a button for the dark toolbar. drop: only the droplet. wheel: only the flower, always open in the page.',
  },
  {
    name: 'value / defaultValue',
    type: 'string',
    default: "'#f7f8fa'",
    description: 'The picked colour, controlled or not.',
  },
  { name: 'onValueChange', type: '(value: string) => void', description: 'Called with the picked colour.' },
  {
    name: 'outer / inner / center',
    type: 'PetalColor[] / PetalColor',
    description: '{ value, label } for each ring, clockwise from the top.',
  },
  {
    name: 'size',
    type: 'number',
    default: '176',
    description: 'Diameter of the open disc in pixels; every petal scales with it.',
  },
  { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Start with the flower open.' },
  { name: 'label', type: 'string', default: "'Colour'", description: 'Accessible name of the trigger.' },
  {
    name: 'PetalToolbar / PetalToolbarButton',
    type: 'components',
    description: 'The dark pill and its plain icon buttons.',
  },
]

export function PetalColorPickerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { variant, size, startOpen } = settings.values
  const [color, setColor] = useState(CENTER_COLOR.value)
  const name = ALL.find((entry) => entry.value === color)?.label ?? color

  const usage = toUsageSnippet({
    component: 'PetalColorPicker',
    from: '@/components/ui/petal-color-picker',
    props: { variant, value: { expression: 'color' }, onValueChange: { expression: 'setColor' }, size },
    defaults: { variant: 'dock', size: 176 },
  })

  const picker = (
    <PetalColorPicker
      key={`${variant}-${size}-${startOpen}`}
      variant={variant}
      value={color}
      onValueChange={setColor}
      size={size}
      defaultOpen={startOpen}
    />
  )

  return (
    <DemoPage
      eyebrow="ui / petal-color-picker"
      title="Petal Color Picker"
      description="A toolbar button that blooms a round glass picker made of overlapping petals: a white centre, a ring of pastels and a ring of saturated hues. Hover or arrow-key through the petals to grow them, click or press Enter to pick, and the flower folds back into the button."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
          />
          <DemoSlider
            label="Disc size"
            value={size}
            min={140}
            max={240}
            step={4}
            unit="px"
            onValueChange={(next) => settings.set('size', next)}
          />
          <DemoSwitch
            label="Open on load"
            checked={startOpen}
            onCheckedChange={(next) => settings.set('startOpen', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/petal-color-picker/'], usage, props: PROPS }}
    >
      <div
        data-testid="stage"
        className="flex min-h-[26rem] w-full flex-col items-center justify-end gap-4 rounded-2xl bg-[#e1e4e7] text-[#1d1f22] px-4 pt-6 pb-10"
      >
        {variant === 'dock' ? (
          <PetalToolbar aria-label="Canvas tools">
            {picker}
            <PetalToolbarButton label="Open folder">
              <Folder aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
            </PetalToolbarButton>
            <PetalToolbarButton label="Delete">
              <Trash2 aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
            </PetalToolbarButton>
          </PetalToolbar>
        ) : (
          picker
        )}
        <p className="m-0 h-5 text-sm text-[#5d6167]" aria-live="polite">
          Colour: <span className="font-medium text-[#1d1f22]">{name}</span>
        </p>
      </div>
    </DemoPage>
  )
}
