import type { ComponentProps, ReactNode } from 'react'

import type { DRAFTING_COLORS } from './drafting-cursor.constants'

export type DraftingCursorColor = keyof typeof DRAFTING_COLORS

export type DraftingCursorLineStyle = 'solid' | 'dashed' | 'dotted'
export type DraftingCursorMarker = 'dot' | 'ring' | 'cross' | 'none'
export type DraftingCursorRulers = 'hover' | 'always' | 'off'
export type DraftingCursorChip = 'ink' | 'accent' | 'outline' | 'off'
export type DraftingCursorUnits = 'px' | 'percent'
export type DraftingCursorOrigin = 'top-left' | 'center'

export type DraftingPoint = { x: number; y: number }

export type DraftingMeasurement = {
  /** Where the drag started, in px from the top-left corner of the area. */
  from: DraftingPoint
  /** Where it was released. */
  to: DraftingPoint
  /** Straight-line length in px. */
  length: number
  /** Acute angle to the horizontal, in degrees. */
  angle: number
}

export type DraftingCursorProps = Omit<ComponentProps<'div'>, 'color'> & {
  /** Colour of the measure line, pill, pins and ruler marks. @default 'purple' */
  accent?: DraftingCursorColor
  /** Crosshair stroke. @default 'solid' */
  lineStyle?: DraftingCursorLineStyle
  /** What sits at the pointer. @default 'dot' */
  marker?: DraftingCursorMarker
  /** Edge rulers: only while the pointer is in, always, or never. @default 'hover' */
  rulers?: DraftingCursorRulers
  /** Coordinate chip next to the pointer. @default 'ink' */
  chip?: DraftingCursorChip
  /** Readouts in px or in percent of the area. @default 'px' */
  units?: DraftingCursorUnits
  /** Where 0,0 is. @default 'top-left' */
  origin?: DraftingCursorOrigin
  /** Optional word in front of the chip's coordinates. */
  label?: string
  /** Crosshair width in px. @default 1 */
  lineWidth?: number
  /** Crosshair opacity, 0–1. @default 0.35 */
  lineOpacity?: number
  /** Empty space in px on each side of the pointer. @default 9 */
  gap?: number
  /** How much the crosshair fades out toward the edges, 0–1. @default 0 */
  edgeFade?: number
  /** Marker size in px. @default 6 */
  markerSize?: number
  /** Ruler depth in px. @default 20 */
  rulerSize?: number
  /** Px between ruler ticks; every 5th is longer, every 10th is labelled. @default 10 */
  tickSpacing?: number
  /** Background grid cell in px, 0 for none. @default 0 */
  grid?: number
  /** Pointer lag, 0 (none) to 0.95 (heavy). @default 0 */
  smoothing?: number
  /** Seconds a released measurement stays before it fades. @default 2.5 */
  measureHold?: number
  /** Pins kept at once; the oldest goes first. @default 4 */
  maxPins?: number
  /** Seconds before a pin fades. @default 8 */
  pinLife?: number
  /** Seconds the rulers take to draw in on mount, 0 to skip. @default 0.7 */
  introDuration?: number
  /** Demo the cursor on its own while no pointer is around. @default true */
  autoplay?: boolean
  /** Speed of the autoplay pointer. @default 1 */
  autoplaySpeed?: number
  /** Called when a drag is released. */
  onMeasure?: (measurement: DraftingMeasurement) => void
  /** Called when a click drops a pin. */
  onPin?: (point: DraftingPoint) => void
  /** Content under the overlay. */
  children?: ReactNode
}
