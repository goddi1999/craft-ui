import { CHARGE_COLORS } from '@/components/ui/charge-card'

import type { BundeslandColor, LiftPose, MapHighlight } from './germany-map.types'

/** Roughly north to south, the order they are painted in. */
export const BUNDESLAND_CODES = [
  'SH',
  'HH',
  'MV',
  'HB',
  'NI',
  'BE',
  'BB',
  'ST',
  'NW',
  'HE',
  'TH',
  'SN',
  'RP',
  'SL',
  'BW',
  'BY',
] as const

export const BUNDESLAND_LOOKS = ['outline', 'dotted', 'filled', 'matt'] as const
export const BUNDESLAND_ENTRANCES = ['none', 'draw', 'rise', 'fade'] as const
export const BUNDESLAND_BORDERS = ['still', 'travel', 'march'] as const
export const MAP_HIGHLIGHTS = ['lift', 'glow', 'none'] as const
export const MAP_ORDERS = ['north', 'south', 'west', 'center'] as const
export const MAP_LABELS = ['code', 'name', 'none'] as const

export const BUNDESLAND_COLOR_NAMES = Object.keys(CHARGE_COLORS) as BundeslandColor[]

/** All outlines share this coordinate system; one unit is about 1.5 km. */
export const MAP_VIEW_BOX = '-8 -4 452 594'
export const MAP_CENTER = { x: 218, y: 293 } as const

/** A state on its own is drawn as if it were this many units across, so its lines stay fine. */
export const SOLO_SPAN = 240
/** Room around a state on its own, as a share of its size, for the lift and its shadow. */
export const SOLO_PAD = 0.12

/** What the looks are mixed with. Set `--map-surface` when the map is not on the page background. */
export const SURFACE = 'var(--map-surface, var(--background))'
/** The far end of the shades: dark on a light page, bright on a dark one. */
export const DEEP = 'var(--map-deep, var(--foreground))'
/** A state without a value. */
export const EMPTY = 'var(--map-empty, var(--border))'

/** Line widths in units. */
export const STROKE = { outline: 1.4, dotted: 1.9, seam: 1.1, pen: 1.4, runner: 2.4 } as const
/** Between two dots, and one dash with its gap, in units. */
export const DOT_GAP = 4.4
export const DASH = { on: 5, off: 4 } as const

/** The share of a shade range that goes from pale to the full colour; the rest goes deeper. */
export const SHADE_TURN = 0.6
export const SHADE = { palest: 22, deepest: 50 } as const
export const DEFAULT_STEPS = 5

/** Seconds. The border draws itself, then the look settles in. */
export const DRAW = { seconds: 1.2, settle: 0.4, ease: [0.65, 0, 0.35, 1] } as const
/** Where a rising state comes from: units below, and smaller. */
export const RISE = {
  y: 14,
  scale: 0.86,
  spring: { type: 'spring', stiffness: 240, damping: 19 },
} as const
export const FADE_SECONDS = 0.6
export const DEFAULT_STAGGER = 0.07

/** A light that runs around the border: its share of the border, and seconds per round. */
export const TRAVEL = { length: 0.16, seconds: 5 } as const
/** Seconds in which the dashes move on by one. */
export const MARCH_SECONDS = 0.55

/** How far a state comes up in units, how much it grows, and its shadow in units. */
export const LIFT: Record<Exclude<MapHighlight, 'none'>, Record<'hover' | 'selected', LiftPose>> = {
  lift: {
    hover: { rise: 2.5, scale: 1.02, shadow: { y: 4, blur: 6, alpha: 0.2 } },
    selected: { rise: 5, scale: 1.04, shadow: { y: 9, blur: 12, alpha: 0.28 } },
  },
  glow: {
    hover: { rise: 0, scale: 1, shadow: { y: 0, blur: 5, alpha: 0.3 } },
    selected: { rise: 0, scale: 1, shadow: { y: 0, blur: 10, alpha: 0.45 } },
  },
}
export const LIFT_SPRING = { type: 'spring', stiffness: 420, damping: 28 } as const
export const INSTANT = { duration: 0 } as const

/** Font sizes in units. */
export const LABEL_SIZE = { code: 10, name: 7.2 } as const
/** A fill lighter than this gets dark text, a darker one white (oklch lightness). */
export const LABEL_FLIP = 0.72

/** How much the other axis counts when an arrow key looks for the next state. */
export const SIDEWAYS_COST = 2
