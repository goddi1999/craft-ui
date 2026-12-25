import type { ComponentProps } from 'react'

import type { ChargeColor } from '@/components/ui/charge-card'

import type {
  BUNDESLAND_BORDERS,
  BUNDESLAND_CODES,
  BUNDESLAND_ENTRANCES,
  BUNDESLAND_LOOKS,
  MAP_HIGHLIGHTS,
  MAP_LABELS,
  MAP_ORDERS,
} from './germany-map.constants'

/** The official two-letter code of a state. */
export type BundeslandCode = (typeof BUNDESLAND_CODES)[number]

/** `outline` and `dotted` are only a border; `filled` has a soft sheen, `matt` is flat and chalky. */
export type BundeslandLook = (typeof BUNDESLAND_LOOKS)[number]

/** How a state arrives: its border draws itself, it rises from below, or it fades in. */
export type BundeslandEntrance = (typeof BUNDESLAND_ENTRANCES)[number]

/** What the border does afterwards: a light `travel`s around it, or its dashes `march`. */
export type BundeslandBorder = (typeof BUNDESLAND_BORDERS)[number]

/** Any agent bot colour, white or the violet accent. */
export type BundeslandColor = ChargeColor

/** How a hovered, focused or selected state stands out. */
export type MapHighlight = (typeof MAP_HIGHLIGHTS)[number]

/** Where a staggered entrance starts. */
export type MapOrder = (typeof MAP_ORDERS)[number]

export type MapLabels = (typeof MAP_LABELS)[number]

export type MapPoint = { x: number; y: number }

export type BundeslandGeometry = {
  name: string
  label: MapPoint
  /** Small states: where the line from the label ends. */
  anchor?: MapPoint
  /** x, y, width, height. */
  box: readonly [number, number, number, number]
  path: string
}

export type LiftPose = {
  rise: number
  scale: number
  shadow: { y: number; blur: number; alpha: number }
}

/** Everything one state can look like and do. */
export type BundeslandStyle = {
  /** @default 'filled' */
  look?: BundeslandLook
  /** @default 'violet' */
  color?: BundeslandColor
  /** @default 'none' */
  entrance?: BundeslandEntrance
  /** @default 'still' */
  border?: BundeslandBorder
}

export type BundeslandShapeProps = Omit<ComponentProps<'g'>, 'children' | 'color'> &
  BundeslandStyle & {
    code: BundeslandCode
    /**
     * 0 to 1: a shade of the colour, from pale to deep. `null` is a state without a value.
     * Left out, the colour is used as it is.
     */
    shade?: number | null
    /** Seconds until the entrance begins. @default 0 */
    delay?: number
    /** It stands above others: the border-only looks get a solid ground. @default false */
    raised?: boolean
    /** Units per line-width step; larger where a state is shown small. @default 1 */
    unit?: number
  }

export type BundeslandProps = Omit<ComponentProps<'svg'>, 'children' | 'color' | 'onSelect'> &
  BundeslandStyle & {
    code: BundeslandCode
    /** 0 to 1: a shade of the colour, from pale to deep. */
    shade?: number
    /** Seconds until the entrance begins. @default 0 */
    delay?: number
    /** @default false */
    selected?: boolean
    /** Makes it a button: click, Enter or Space. */
    onSelect?: (code: BundeslandCode) => void
    /** How it stands out on hover, on focus and when selected. @default 'lift' */
    highlight?: MapHighlight
  }

export type GermanyMapProps = Omit<
  ComponentProps<'svg'>,
  'children' | 'color' | 'onSelect' | 'values' | 'order'
> &
  BundeslandStyle & {
    /** Another look, colour, entrance or border for single states. */
    states?: Partial<Record<BundeslandCode, BundeslandStyle>>
    /** A number per state turns the map into a choropleth: the higher, the deeper the shade. */
    values?: Partial<Record<BundeslandCode, number>>
    /** The values that get the palest and the deepest shade. @default the lowest and highest value */
    domain?: readonly [number, number]
    /** How many shades there are; 0 for a stepless range. @default 5 */
    steps?: number
    /** How a value is read out. @default the number itself */
    formatValue?: (value: number, code: BundeslandCode) => string
    /** @default 'code' */
    labels?: MapLabels
    /** Seconds between two states of an entrance. @default 0.07 */
    stagger?: number
    /** Where the entrance starts. @default 'north' */
    order?: MapOrder
    /** How a hovered, focused or selected state stands out. @default 'lift' */
    highlight?: MapHighlight
    /** The selected state, when it is held outside. `null` is none. */
    selected?: BundeslandCode | null
    /** @default null */
    defaultSelected?: BundeslandCode | null
    /** A click, Enter or Space on a state; `null` when the selected one is picked again, or on Escape. */
    onSelect?: (code: BundeslandCode | null) => void
    /** The name of the map for screen readers. @default 'Map of Germany' */
    label?: string
  }
