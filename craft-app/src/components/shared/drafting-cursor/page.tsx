import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  DraftingCursor,
  type DraftingCursorChip,
  type DraftingCursorColor,
  type DraftingCursorLineStyle,
  type DraftingCursorMarker,
  type DraftingCursorOrigin,
  type DraftingCursorRulers,
  type DraftingCursorUnits,
} from '@/components/ui/drafting-cursor'

const PRESETS = ['drafting', 'blueprint', 'minimal', 'neon'] as const
type Preset = (typeof PRESETS)[number]

const ACCENTS: readonly DraftingCursorColor[] = ['purple', 'blue', 'green', 'orange', 'pink', 'red']
const LINE_STYLES: readonly DraftingCursorLineStyle[] = ['solid', 'dashed', 'dotted']
const MARKERS: readonly DraftingCursorMarker[] = ['dot', 'ring', 'cross', 'none']
const RULERS: readonly DraftingCursorRulers[] = ['hover', 'always', 'off']
const CHIPS: readonly DraftingCursorChip[] = ['ink', 'accent', 'outline', 'off']
const UNITS: readonly DraftingCursorUnits[] = ['px', 'percent']
const ORIGINS: readonly DraftingCursorOrigin[] = ['top-left', 'center']

// the component's own defaults; the Drafting preset is exactly these
const COMPONENT_DEFAULTS = {
  accent: 'purple',
  lineStyle: 'solid',
  marker: 'dot',
  rulers: 'hover',
  chip: 'ink',
  units: 'px',
  origin: 'top-left',
  label: '',
  lineWidth: 1,
  lineOpacity: 0.35,
  gap: 9,
  edgeFade: 0,
  markerSize: 6,
  rulerSize: 20,
  tickSpacing: 10,
  grid: 0,
  smoothing: 0,
  measureHold: 2.5,
  maxPins: 4,
  pinLife: 8,
  introDuration: 0.7,
  autoplay: true,
  autoplaySpeed: 1,
}

const DEFAULTS = {
  preset: 'drafting' as Preset,
  accent: 'purple' as DraftingCursorColor,
  lineStyle: 'solid' as DraftingCursorLineStyle,
  marker: 'dot' as DraftingCursorMarker,
  rulers: 'hover' as DraftingCursorRulers,
  chip: 'ink' as DraftingCursorChip,
  units: 'px' as DraftingCursorUnits,
  origin: 'top-left' as DraftingCursorOrigin,
  label: '',
  lineWidth: 1,
  lineOpacity: 0.35,
  gap: 9,
  edgeFade: 0,
  markerSize: 6,
  rulerSize: 20,
  tickSpacing: 10,
  grid: 0,
  smoothing: 0,
  measureHold: 2.5,
  maxPins: 4,
  pinLife: 8,
  introDuration: 0.7,
  autoplay: true,
  autoplaySpeed: 1,
}

type Settings = typeof DEFAULTS

const PRESET_VALUES: Record<Preset, Partial<Settings>> = {
  drafting: {
    accent: 'purple',
    lineStyle: 'solid',
    marker: 'dot',
    rulers: 'hover',
    chip: 'ink',
    lineOpacity: 0.35,
    edgeFade: 0,
    grid: 0,
    smoothing: 0,
  },
  blueprint: {
    accent: 'blue',
    lineStyle: 'dashed',
    marker: 'ring',
    rulers: 'always',
    chip: 'accent',
    lineOpacity: 0.45,
    edgeFade: 0,
    grid: 20,
    smoothing: 0,
  },
  minimal: {
    accent: 'green',
    lineStyle: 'solid',
    marker: 'dot',
    rulers: 'off',
    chip: 'outline',
    lineOpacity: 0.2,
    edgeFade: 0.6,
    grid: 0,
    smoothing: 0.4,
  },
  neon: {
    accent: 'pink',
    lineStyle: 'dotted',
    marker: 'cross',
    rulers: 'hover',
    chip: 'accent',
    lineOpacity: 0.6,
    edgeFade: 0.3,
    grid: 0,
    smoothing: 0.65,
  },
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'accent',
    type: "'purple' | 'blue' | 'green' | … (app palette)",
    default: "'purple'",
    description:
      'Measure line, pill, pins, marker and ruler marks. The crosshair uses the text colour.',
  },
  {
    name: 'lineStyle',
    type: "'solid' | 'dashed' | 'dotted'",
    default: "'solid'",
    description: 'Crosshair stroke.',
  },
  {
    name: 'marker',
    type: "'dot' | 'ring' | 'cross' | 'none'",
    default: "'dot'",
    description: 'What sits at the pointer. `none` shows the system crosshair cursor instead.',
  },
  {
    name: 'rulers',
    type: "'hover' | 'always' | 'off'",
    default: "'hover'",
    description: 'Edge rulers: fade in with the pointer, stay, or hide.',
  },
  {
    name: 'chip',
    type: "'ink' | 'accent' | 'outline' | 'off'",
    default: "'ink'",
    description: 'The X/Y readout next to the pointer. It hides while you drag.',
  },
  {
    name: 'units',
    type: "'px' | 'percent'",
    default: "'px'",
    description: 'Readouts in px or in percent of the area.',
  },
  {
    name: 'origin',
    type: "'top-left' | 'center'",
    default: "'top-left'",
    description: 'Where 0,0 is, for the rulers and every readout.',
  },
  { name: 'label', type: 'string', description: 'A word shown in front of the coordinates.' },
  { name: 'lineWidth', type: 'number', default: '1', description: 'Crosshair width in px.' },
  { name: 'lineOpacity', type: 'number', default: '0.35', description: 'Crosshair opacity, 0–1.' },
  {
    name: 'gap',
    type: 'number',
    default: '9',
    description: 'Space in px left open around the pointer.',
  },
  {
    name: 'edgeFade',
    type: 'number',
    default: '0',
    description: 'How much the crosshair fades out toward the edges, 0–1.',
  },
  { name: 'markerSize', type: 'number', default: '6', description: 'Marker size in px.' },
  { name: 'rulerSize', type: 'number', default: '20', description: 'Ruler depth in px.' },
  {
    name: 'tickSpacing',
    type: 'number',
    default: '10',
    description: 'Px between ticks; every 5th is longer and every 10th is labelled.',
  },
  {
    name: 'grid',
    type: 'number',
    default: '0',
    description: 'Background grid cell in px, 0 for none.',
  },
  {
    name: 'smoothing',
    type: 'number',
    default: '0',
    description: 'Pointer lag from 0 (none) to 0.95. Off when reduced motion is on.',
  },
  {
    name: 'measureHold',
    type: 'number',
    default: '2.5',
    description: 'Seconds a released measurement stays before it fades (400 ms).',
  },
  {
    name: 'maxPins',
    type: 'number',
    default: '4',
    description: 'A click drops a pin; the oldest goes past this.',
  },
  { name: 'pinLife', type: 'number', default: '8', description: 'Seconds before a pin fades.' },
  {
    name: 'introDuration',
    type: 'number',
    default: '0.7',
    description: 'Seconds the rulers take to draw in the first time they show.',
  },
  {
    name: 'autoplay',
    type: 'boolean',
    default: 'true',
    description:
      'After 2.5 s without a pointer, a ghost pointer glides, measures and pins on its own.',
  },
  {
    name: 'autoplaySpeed',
    type: 'number',
    default: '1',
    description: 'Speed of the ghost pointer.',
  },
  {
    name: 'onMeasure',
    type: '(m: DraftingMeasurement) => void',
    description: 'Called on release with from, to, length (px) and angle (°).',
  },
  {
    name: 'onPin',
    type: '(point: DraftingPoint) => void',
    description: 'Called when a click drops a pin.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the area. Give it a size.' },
]

export function DraftingCursorPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { preset, autoplay, label, ...values } = settings.values

  const applyPreset = (next: Preset) => {
    settings.set('preset', next)
    for (const [key, value] of Object.entries(PRESET_VALUES[next])) {
      settings.set(key as keyof Settings, value as never)
    }
  }

  const usage = toUsageSnippet({
    component: 'DraftingCursor',
    from: '@/components/ui/drafting-cursor',
    props: { className: 'h-96 w-full', ...values, label: label || undefined, autoplay },
    defaults: COMPONENT_DEFAULTS,
  })

  const group = <K extends keyof Settings>(
    title: string,
    key: K,
    options: readonly Settings[K][],
  ) => (
    <DemoControlGroup
      title={title}
      options={options as readonly (Settings[K] & string)[]}
      value={settings.values[key] as Settings[K] & string}
      onChange={(next) => settings.set(key, next as Settings[K])}
    />
  )

  const slider = (
    label: string,
    key: keyof Settings,
    min: number,
    max: number,
    step: number,
    unit?: string,
  ) => (
    <DemoSlider
      label={label}
      value={settings.values[key] as number}
      onValueChange={(next) => settings.set(key, next as never)}
      min={min}
      max={max}
      step={step}
      unit={unit}
    />
  )

  return (
    <DemoPage
      eyebrow="ui / drafting-cursor"
      title="Drafting Cursor"
      description="Hairline crosshairs with edge rulers, a coordinate readout and drag-to-measure. Drag to measure length and angle; the result holds, then fades. Click to drop a pin. Leave the area and an autoplay pointer takes over."
      bleed
      align="stretch"
      previewClassName="h-[480px] min-h-0"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Preset"
            options={PRESETS}
            value={preset}
            onChange={applyPreset}
          />
          {group('Accent', 'accent', ACCENTS)}
          {group('Line style', 'lineStyle', LINE_STYLES)}
          {group('Marker', 'marker', MARKERS)}
          {group('Rulers', 'rulers', RULERS)}
          {group('Chip', 'chip', CHIPS)}
          {group('Units', 'units', UNITS)}
          {group('Origin', 'origin', ORIGINS)}
          <DemoTextField
            label="Label"
            value={label}
            onValueChange={(next) => settings.set('label', next)}
            placeholder="Aim"
            maxLength={12}
          />
          {slider('Line width', 'lineWidth', 0.5, 3, 0.25, 'px')}
          {slider('Line opacity', 'lineOpacity', 0.05, 1, 0.05)}
          {slider('Gap', 'gap', 0, 24, 1, 'px')}
          {slider('Edge fade', 'edgeFade', 0, 1, 0.05)}
          {slider('Marker size', 'markerSize', 2, 16, 1, 'px')}
          {slider('Ruler size', 'rulerSize', 12, 32, 1, 'px')}
          {slider('Tick spacing', 'tickSpacing', 4, 25, 1, 'px')}
          {slider('Grid', 'grid', 0, 64, 4, 'px')}
          {slider('Smoothing', 'smoothing', 0, 0.95, 0.05)}
          {slider('Measure hold', 'measureHold', 0, 8, 0.5, 's')}
          {slider('Max pins', 'maxPins', 0, 12, 1)}
          {slider('Pin life', 'pinLife', 1, 20, 1, 's')}
          {slider('Intro duration', 'introDuration', 0, 2, 0.05, 's')}
          {slider('Autoplay speed', 'autoplaySpeed', 0.25, 3, 0.25)}
          <DemoSwitch
            label="Autoplay"
            checked={autoplay}
            onCheckedChange={(next) => settings.set('autoplay', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/drafting-cursor/'], usage, props: PROPS }}
    >
      <DraftingCursor
        className="size-full"
        {...values}
        label={label || undefined}
        autoplay={autoplay}
      />
    </DemoPage>
  )
}
