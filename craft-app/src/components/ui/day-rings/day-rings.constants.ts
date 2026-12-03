// the theme's eleven accent tokens (`--oklch-*` in index.css); the rings take one as their colour
export const DAY_RINGS_COLORS = [
  'violet',
  'black',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'orange',
  'pink',
  'darkblue',
] as const

// strong ease-out: rings and pages land quickly instead of crawling into place
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

// each ring draws its progress on load, one after another from the left
export const RING_DRAW = 0.6
export const RING_STAGGER = 0.04

// a page slides in from the side it came from, a short distance
export const PAGE_SLIDE = 16
export const PAGE_DURATION = 0.22

// ring geometry in viewBox units
export const RING_BOX = 48
export const RING_STROKE = 4.5
export const RING_RADIUS = (RING_BOX - RING_STROKE) / 2
