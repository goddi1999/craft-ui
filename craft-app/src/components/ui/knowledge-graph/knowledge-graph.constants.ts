import { PALETTE_NAMES, type PaletteColor } from '@/lib/colors'

/** Colours that are easy to tell apart come first, then the rest of the palette. */
const FIRST_COLORS: readonly PaletteColor[] = [
  'blue',
  'orange',
  'green',
  'purple',
  'rose',
  'amber',
  'cyan',
  'pink',
  'lime',
  'indigo',
  'red',
  'turquoise',
]

/** What a kind or a note without its own colour gets, in turn: every palette colour once. */
export const COLOR_ORDER: readonly PaletteColor[] = [
  ...FIRST_COLORS,
  ...PALETTE_NAMES.filter((name) => !FIRST_COLORS.includes(name)),
]

export const DEFAULT_KIND = 'Notes'

export const NODE_R = 18
export const FOCUS_R = 28
export const ICON_SIZE = 18
export const FOCUS_ICON_SIZE = 26

/** Name under a node, in px. `charWidth` is the mean letter width as a share of the size. */
export const LABEL = { size: 12, focusSize: 14, gap: 8, lineHeight: 1.25, charWidth: 0.56 } as const
/** Canvas area per note, in px², below which only the centred and the lit notes show a name. */
export const LABEL_AREA = 22000

/** d3-style forces, tuned for 5–15 nodes. */
export const SIM = {
  /** Push between two outer notes, as a share of the canvas area. */
  charge: 0.032,
  /** Spring stiffness of a link between two outer notes: weak, it only brings them side by side. */
  link: 0.006,
  /** Pull of the outer notes to an oval around the centred one, which fits the canvas. */
  orbit: 0.16,
  /** Size of that oval, as a share of the largest one that fits. */
  orbitSize: 0.9,
  /** Pull of the focused note to the centre. */
  focusPull: 0.16,
  /** Share of velocity lost every tick. */
  velocityDecay: 0.42,
  alphaDecay: 0.018,
  alphaMin: 0.004,
  /** Keep nodes this far inside the canvas. */
  margin: 10,
  /** Free space kept between two notes, names included. */
  clearance: 8,
} as const

/** Notes that leave the graph fade for this long before they unmount. */
export const LEAVE_MS = 280
/** Pointer travel before a press on a node becomes a drag instead of a click. */
export const DRAG_SLOP = 4
