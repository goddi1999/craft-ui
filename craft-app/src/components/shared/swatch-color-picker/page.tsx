import { Tag } from 'lucide-react'
import { useState } from 'react'
import { parseColor, type Color } from 'react-aria-components'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CHART_COLORS } from '@/components/ui/chart-card'
import { ColorWell, SwatchColorPicker } from '@/components/ui/swatch-color-picker'
import { NEUTRALS } from '@/lib/colors'

// The app's 11 standard colours plus the 3 chart tones: two rows of 7.
const PRESETS = Object.values(CHART_COLORS)

const MODES = ['inline', 'well'] as const

const START_COLOR = CHART_COLORS.blue

const DEFAULTS = {
  showAlpha: false,
  swatches: true,
  mode: 'inline' as (typeof MODES)[number],
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'value / defaultValue',
    type: 'string | Color',
    description: 'The colour, as a CSS colour string or a React Aria `Color` (from `parseColor`).',
  },
  {
    name: 'onChange',
    type: '(color: Color) => void',
    description: 'Called on every change while dragging.',
  },
  {
    name: 'onChangeEnd',
    type: '(color: Color) => void',
    description: 'Called once a drag or edit ends.',
  },
  {
    name: 'showAlpha',
    type: 'boolean',
    default: 'false',
    description: 'Adds an opacity rail over a checkerboard.',
  },
  { name: 'swatches', type: 'string[]', description: 'Preset colours in a grid under the editor.' },
  {
    name: 'className',
    type: 'string',
    description: 'Classes on the editor, e.g. a width (228px by default).',
  },
  {
    name: 'placement',
    type: "PopoverProps['placement']",
    default: "'bottom start'",
    description: '`ColorWell` only. Where the popover opens.',
  },
  {
    name: 'wellClassName',
    type: 'string',
    description: '`ColorWell` only. Classes on the round swatch button, e.g. a size.',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'Color'",
    description: '`ColorWell` only. Names the swatch button and its popover.',
  },
]

/** Black or white text, whichever reads better on the picked colour. */
function readableText(color: Color) {
  const rgb = color.toFormat('rgb')
  const [r, g, b] = (['red', 'green', 'blue'] as const).map((channel) =>
    rgb.getChannelValue(channel),
  )
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? NEUTRALS[950] : '#ffffff'
}

export function SwatchColorPickerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { showAlpha, swatches, mode } = settings.values
  const [color, setColor] = useState(() => parseColor(START_COLOR))

  const hex = color.toString(showAlpha ? 'hexa' : 'hex').toUpperCase()
  const fill = showAlpha
    ? color.toString('css')
    : color.withChannelValue('alpha', 1).toString('css')
  const textColor = readableText(color)
  const presets = swatches ? PRESETS : undefined

  const usage = toUsageSnippet({
    component: mode === 'inline' ? 'SwatchColorPicker' : 'ColorWell',
    from: '@/components/ui/swatch-color-picker',
    props: {
      'aria-label': mode === 'well' ? 'Label colour' : undefined,
      value: { expression: 'color' },
      onChange: { expression: 'setColor' },
      showAlpha,
      swatches: swatches ? { expression: 'PRESETS' } : undefined,
    },
    defaults: { showAlpha: false },
  })

  const preview = (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <span
          className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors duration-150"
          style={{ backgroundColor: fill, color: textColor }}
        >
          <Tag className="size-3.5" aria-hidden />
          Design
        </span>
        <button
          type="button"
          className="h-9 rounded-full px-4 text-sm font-medium transition-[transform,background-color] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100"
          style={{ backgroundColor: fill, color: textColor }}
        >
          Save changes
        </button>
      </div>
      <output aria-live="polite" className="font-mono text-xs text-muted-foreground tabular-nums">
        {hex}
      </output>
    </div>
  )

  return (
    <DemoPage
      eyebrow="ui / swatch-color-picker"
      title="Swatch Color Picker"
      description="Choose a colour by eye or by hex: a saturation and brightness field, a hue rail, an optional opacity rail and presets. Use it inline, or as a round colour well that opens the editor in a popover. Every control works by keyboard. Adapted from BoardUI (MIT)."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Mode"
            options={MODES}
            value={mode}
            onChange={(next) => settings.set('mode', next)}
            format={(value) => (value === 'inline' ? 'Inline' : 'Well')}
          />
          <DemoSwitch
            label="Show alpha"
            checked={showAlpha}
            onCheckedChange={(next) => settings.set('showAlpha', next)}
          />
          <DemoSwitch
            label="Swatches"
            checked={swatches}
            onCheckedChange={(next) => settings.set('swatches', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/swatch-color-picker/'], usage, props: PROPS }}
    >
      {mode === 'inline' ? (
        <div className="flex flex-wrap items-center justify-center gap-10">
          <div className="rounded-3xl bg-popover p-2.5 shadow-lg ring-1 shadow-black/8 ring-border">
            <SwatchColorPicker
              value={color}
              onChange={setColor}
              showAlpha={showAlpha}
              swatches={presets}
            />
          </div>
          {preview}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-8">
          <div className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-xs ring-1 ring-border">
            <ColorWell
              aria-label="Label colour"
              value={color}
              onChange={setColor}
              showAlpha={showAlpha}
              swatches={presets}
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">Label colour</span>
              <span className="font-mono text-xs text-muted-foreground">{hex}</span>
            </div>
          </div>
          {preview}
        </div>
      )}
    </DemoPage>
  )
}
