import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CHARGE_COLORS } from '@/components/ui/charge-card'
import {
  Bundesland,
  BUNDESLAENDER,
  BUNDESLAND_BORDERS,
  BUNDESLAND_CODES,
  BUNDESLAND_ENTRANCES,
  BUNDESLAND_LOOKS,
  GermanyMap,
  MAP_HIGHLIGHTS,
  MAP_LABELS,
  MAP_ORDERS,
  type BundeslandBorder,
  type BundeslandCode,
  type BundeslandColor,
  type BundeslandEntrance,
  type BundeslandLook,
  type BundeslandStyle,
  type MapHighlight,
  type MapLabels,
  type MapOrder,
} from '@/components/ui/germany-map'

const VIEWS = ['map', 'one state'] as const
const SELECTABLE = ['none', ...BUNDESLAND_CODES] as const

const BORDER_NAMES: Record<BundeslandBorder, string> = {
  still: 'still',
  travel: 'travelling light',
  march: 'marching dashes',
}

/** Inhabitants in millions, rounded: sample numbers for the shades. */
const POPULATION: Record<BundeslandCode, number> = {
  SH: 3,
  HH: 1.9,
  MV: 1.6,
  HB: 0.7,
  NI: 8.1,
  BE: 3.8,
  BB: 2.6,
  ST: 2.2,
  NW: 18.1,
  HE: 6.4,
  TH: 2.1,
  SN: 4.1,
  RP: 4.2,
  SL: 1,
  BW: 11.3,
  BY: 13.4,
}

/** A few states that go their own way, to show that each one is set on its own. */
const MIXED: Partial<Record<BundeslandCode, BundeslandStyle>> = {
  BY: { look: 'dotted', border: 'march', color: 'amber' },
  BW: { look: 'outline', border: 'travel', color: 'coral' },
  NW: { look: 'matt', color: 'mint' },
  HE: { look: 'outline', color: 'blue' },
  BE: { look: 'filled', color: 'rose' },
  SH: { look: 'dotted', color: 'pine' },
}

const MIXED_SOURCE = `{
  BY: { look: 'dotted', border: 'march', color: 'amber' },
  BW: { look: 'outline', border: 'travel', color: 'coral' },
  NW: { look: 'matt', color: 'mint' },
}`

const DEFAULTS = {
  view: 'map' as (typeof VIEWS)[number],
  selected: null as BundeslandCode | null,
  state: 'BY' as BundeslandCode,
  look: 'filled' as BundeslandLook,
  color: 'indigo' as BundeslandColor,
  entrance: 'draw' as BundeslandEntrance,
  order: 'north' as MapOrder,
  border: 'still' as BundeslandBorder,
  highlight: 'lift' as MapHighlight,
  labels: 'code' as MapLabels,
  shaded: true,
  mixed: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'look',
    type: "'outline' | 'dotted' | 'filled' | 'matt'",
    default: "'filled'",
    description:
      'Only a border, a dotted border, a fill with a soft sheen, or a flat, chalky fill.',
  },
  {
    name: 'color',
    type: 'BundeslandColor',
    default: "'violet'",
    description: 'Any agent bot colour, white or the violet accent.',
  },
  {
    name: 'entrance',
    type: "'none' | 'draw' | 'rise' | 'fade'",
    default: "'none'",
    description:
      'How the states arrive, one after the other: the border draws itself, they rise, or they fade in.',
  },
  {
    name: 'border',
    type: "'still' | 'travel' | 'march'",
    default: "'still'",
    description: 'What a border does afterwards: a light travels around it, or its dashes march.',
  },
  {
    name: 'states',
    type: 'Partial<Record<BundeslandCode, BundeslandStyle>>',
    description: 'Another look, colour, entrance or border for single states.',
  },
  {
    name: 'values',
    type: 'Partial<Record<BundeslandCode, number>>',
    description:
      'A number per state shades the map: the higher, the deeper. States without one stay grey.',
  },
  {
    name: 'domain',
    type: '[number, number]',
    default: 'lowest and highest value',
    description: 'The values that get the palest and the deepest shade.',
  },
  {
    name: 'steps',
    type: 'number',
    default: '5',
    description: 'How many shades there are; 0 for a stepless range.',
  },
  {
    name: 'formatValue',
    type: '(value: number, code: BundeslandCode) => string',
    description: 'How a value is read out by a screen reader, after the name of the state.',
  },
  {
    name: 'labels',
    type: "'code' | 'name' | 'none'",
    default: "'code'",
    description: 'Small states have their label beside the map, with a line to them.',
  },
  {
    name: 'stagger',
    type: 'number',
    default: '0.07',
    description: 'Seconds between two states of an entrance.',
  },
  {
    name: 'order',
    type: "'north' | 'south' | 'west' | 'center'",
    default: "'north'",
    description: 'Where the entrance starts.',
  },
  {
    name: 'highlight',
    type: "'lift' | 'glow' | 'none'",
    default: "'lift'",
    description: 'How a hovered, focused or selected state stands out.',
  },
  {
    name: 'selected',
    type: 'BundeslandCode | null',
    description: 'The selected state, when it is held outside. Leave it out and the map keeps it.',
  },
  {
    name: 'defaultSelected',
    type: 'BundeslandCode | null',
    default: 'null',
    description: 'The state that is selected at first.',
  },
  {
    name: 'onSelect',
    type: '(code: BundeslandCode | null) => void',
    description:
      'A click, Enter or Space on a state. null when the selected one is picked again, or on Escape.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Map of Germany'",
    description: 'The name of the map for screen readers.',
  },
  {
    name: 'className',
    type: 'string',
    description:
      'Sets the width. Set --map-surface there when the map is not on the page background.',
  },
  {
    name: '<Bundesland code>',
    type: 'BundeslandCode',
    description:
      'One state on its own, with the same look, color, entrance, border and highlight. With onSelect it is a button; selected keeps it up. shade (0 to 1) picks a shade.',
  },
  {
    name: '<BundeslandShape code>',
    type: 'BundeslandCode',
    description:
      'The bare <g> of a state for an svg of your own that uses MAP_VIEW_BOX. BUNDESLAENDER holds name, path, box and label position per code.',
  },
]

export function GermanyMapPage() {
  const settings = useDemoSettings(DEFAULTS)
  const [round, setRound] = useState(0)
  const { view, selected, state, look, color, entrance, order, border, highlight, labels } =
    settings.values
  const { shaded, mixed } = settings.values

  const handleSelect = (code: BundeslandCode | null) => settings.set('selected', code)

  const usage =
    view === 'map'
      ? toUsageSnippet({
          component: 'GermanyMap',
          from: '@/components/ui/germany-map',
          props: {
            look,
            color,
            entrance,
            order,
            border,
            highlight,
            labels,
            values: shaded ? { expression: 'population' } : undefined,
            states: mixed ? { expression: MIXED_SOURCE } : undefined,
            selected: selected ? { expression: 'selected' } : undefined,
            onSelect: selected ? { expression: 'setSelected' } : undefined,
          },
          defaults: {
            look: 'filled',
            color: 'violet',
            entrance: 'none',
            order: 'north',
            border: 'still',
            highlight: 'lift',
            labels: 'code',
          },
        })
      : toUsageSnippet({
          component: 'Bundesland',
          from: '@/components/ui/germany-map',
          props: {
            code: state,
            look,
            color,
            entrance,
            border,
            highlight,
            selected: selected === state,
            onSelect: { expression: 'handleSelect' },
          },
          defaults: {
            look: 'filled',
            color: 'violet',
            entrance: 'none',
            border: 'still',
            highlight: 'lift',
            selected: false,
          },
        })

  return (
    <DemoPage
      eyebrow="ui / germany-map"
      title="Germany Map"
      description={
        <>
          Germany as sixteen separate states. Each one has its own look, colour, entrance and
          border, so a single state can be drawn, lifted or outlined on its own, and a number per
          state shades the map. Pick a state by click or with the arrow keys and Enter. Boundaries:{' '}
          <a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer">
            geoBoundaries
          </a>{' '}
          (CC BY 4.0).
        </>
      }
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
          />
          {view === 'map' ? (
            <DemoControlGroup
              title="Selected state"
              options={SELECTABLE}
              value={selected ?? 'none'}
              onChange={(next) => handleSelect(next === 'none' ? null : next)}
            />
          ) : (
            <DemoControlGroup
              title="State"
              options={BUNDESLAND_CODES}
              value={state}
              onChange={(next) => settings.set('state', next)}
            />
          )}
          <DemoControlGroup
            title="Look"
            options={BUNDESLAND_LOOKS}
            value={look}
            onChange={(next) => settings.set('look', next)}
          />
          <DemoSwatches
            label="Color"
            colors={CHARGE_COLORS}
            value={color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoControlGroup
            title="Entrance"
            options={BUNDESLAND_ENTRANCES}
            value={entrance}
            onChange={(next) => settings.set('entrance', next)}
          />
          <DemoControlGroup
            title="Starts in the"
            options={MAP_ORDERS}
            value={order}
            onChange={(next) => settings.set('order', next)}
          />
          <DemoControlGroup
            title="Border"
            options={BUNDESLAND_BORDERS}
            value={border}
            onChange={(next) => settings.set('border', next)}
            format={(option) => BORDER_NAMES[option]}
          />
          <DemoControlGroup
            title="Hover and selected"
            options={MAP_HIGHLIGHTS}
            value={highlight}
            onChange={(next) => settings.set('highlight', next)}
          />
          <DemoControlGroup
            title="Labels"
            options={MAP_LABELS}
            value={labels}
            onChange={(next) => settings.set('labels', next)}
          />
          <DemoSwitch
            label="Shades by value (inhabitants)"
            checked={shaded}
            onCheckedChange={(next) => settings.set('shaded', next)}
          />
          <DemoSwitch
            label="Some states go their own way"
            checked={mixed}
            onCheckedChange={(next) => settings.set('mixed', next)}
          />
          <DemoAction onClick={() => setRound((current) => current + 1)}>Play again</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/germany-map/'], usage, props: PROPS }}
    >
      {view === 'map' ? (
        <GermanyMap
          key={`${round}-${look}-${entrance}-${order}`}
          look={look}
          color={color}
          entrance={entrance}
          order={order}
          border={border}
          highlight={highlight}
          labels={labels}
          values={shaded ? POPULATION : undefined}
          formatValue={(value) => `${value} million inhabitants`}
          states={mixed ? MIXED : undefined}
          selected={selected}
          onSelect={handleSelect}
          className="max-w-96 [--map-surface:var(--card)]"
        />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <Bundesland
            key={`${round}-${look}-${entrance}-${state}`}
            code={state}
            look={look}
            color={color}
            entrance={entrance}
            border={border}
            highlight={highlight}
            selected={selected === state}
            onSelect={(code) => handleSelect(code === selected ? null : code)}
            className="max-h-96 max-w-sm [--map-surface:var(--card)]"
          />
          {labels === 'none' ? null : (
            <p className="text-sm text-muted-foreground">
              {labels === 'code' ? state : BUNDESLAENDER[state].name}
            </p>
          )}
        </div>
      )}
    </DemoPage>
  )
}
