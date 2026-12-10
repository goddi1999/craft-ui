import type { PetalColor } from './petal-color-picker.types'

// clockwise from the top, read off the reference: a charcoal petal at 12 o'clock, then the hue wheel
export const OUTER_COLORS: PetalColor[] = [
  { value: '#3b3438', label: 'Charcoal' },
  { value: '#ff6347', label: 'Tomato' },
  { value: '#ffd23f', label: 'Sunflower' },
  { value: '#b6f04a', label: 'Lime' },
  { value: '#46e66c', label: 'Green' },
  { value: '#17e6b0', label: 'Mint' },
  { value: '#2fe3ef', label: 'Cyan' },
  { value: '#4ea4ff', label: 'Sky' },
  { value: '#6c6cff', label: 'Indigo' },
  { value: '#b94cff', label: 'Violet' },
  { value: '#ff4bd0', label: 'Magenta' },
  { value: '#f4475f', label: 'Rose' },
]

export const INNER_COLORS: PetalColor[] = [
  { value: '#e1e3e7', label: 'Mist' },
  { value: '#fdf5c6', label: 'Cream' },
  { value: '#d3fbdf', label: 'Honeydew' },
  { value: '#d3f3fa', label: 'Ice' },
  { value: '#dcd8ff', label: 'Lavender' },
  { value: '#f8d7ea', label: 'Blush' },
]

export const CENTER_COLOR: PetalColor = { value: '#f7f8fa', label: 'White' }

// sizes as a share of the disc diameter, measured on the reference
export const RING = {
  outer: { radius: 0.315, size: 0.245 },
  inner: { radius: 0.16, size: 0.22 },
  center: { radius: 0, size: 0.215 },
} as const

export const DISC_SIZE = 176
// gap between the toolbar and the bottom of the disc
export const DISC_GAP = 10

// the bloom: about 250 ms from the button to full size at 48 fps, with a hair of overshoot
export const OPEN_SPRING = { type: 'spring', duration: 0.38, bounce: 0.18 } as const
// petals spread from the middle a beat after the disc starts, outer ring last
export const RING_DELAY = { center: 0, inner: 0.02, outer: 0.05 } as const
// it folds back in about 3 frames at 24 fps
export const CLOSE_DURATION = 0.14
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// hover: an underdamped spring (damping ratio 0.55, ≈12 % overshoot) sampled into CSS linear(), so
// it stays a transition — interruptible, off the main thread — but lands with a small bounce
export const SPRING_EASE =
  'linear(0, 0.04, 0.142, 0.281, 0.435, 0.589, 0.731, 0.853, 0.953, 1.028, 1.079, 1.111, 1.125, 1.125, 1.116, 1.101, 1.082, 1.062, 1.043, 1.027, 1.012, 1.001, 0.993, 0.988, 1)'

// picking with the pointer: the flower stays open this long so the ripple can be seen, then folds
export const PICK_HOLD_MS = 260
// the ripple sweeps from the picked petal past the far edge of the disc
export const RIPPLE_DURATION = 0.45

// the conic rim runs the same hues as the outer ring
export const RIM_GRADIENT =
  'conic-gradient(from 0deg, #ff6347, #ffd23f, #46e66c, #2fe3ef, #4ea4ff, #6c6cff, #b94cff, #ff4bd0, #f4475f, #ff6347)'

const BUTTON_CLASS = [
  'grid size-9 place-items-center rounded-[10px] outline-none',
  'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.96]',
].join(' ')

/** The droplet without the dark pill: it takes the text colour around it. */
export const DROP_BUTTON_CLASS = [
  BUTTON_CLASS,
  'text-current hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current',
].join(' ')

export const TOOLBAR_BUTTON_CLASS = [
  BUTTON_CLASS,
  'hover:bg-white/[.07] hover:text-[#c9cbcf] focus-visible:ring-2 focus-visible:ring-white/50',
].join(' ')
