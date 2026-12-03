/** The 11 ring colours, inlined as oklch so the component needs no theme variables. */
export const PRACTICE_RINGS_COLORS = {
  violet: { label: 'Violet', value: '0.76 0.18 305' },
  indigo: { label: 'Indigo', value: '0.74 0.15 275' },
  blue: { label: 'Blue', value: '0.78 0.14 245' },
  cyan: { label: 'Cyan', value: '0.8 0.13 215' },
  teal: { label: 'Teal', value: '0.78 0.14 185' },
  green: { label: 'Green', value: '0.8 0.16 150' },
  lime: { label: 'Lime', value: '0.84 0.18 125' },
  orange: { label: 'Orange', value: '0.82 0.17 55' },
  pink: { label: 'Pink', value: '0.8 0.17 10' },
  red: { label: 'Red', value: '0.63 0.24 27' },
  yellow: { label: 'Yellow', value: '0.85 0.19 95' },
} as const

export const PRACTICE_RINGS_COLOR_IDS = [
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'orange',
  'pink',
  'red',
  'yellow',
] as const satisfies readonly (keyof typeof PRACTICE_RINGS_COLORS)[]

export const RING_SIZE = 48
export const RING_STROKE = 4
export const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
export const RING_LENGTH = 2 * Math.PI * RING_RADIUS

/** How long one ring takes to fill on load, and the delay between neighbours. */
export const RING_FILL_S = 0.7
export const RING_STAGGER_S = 0.05
