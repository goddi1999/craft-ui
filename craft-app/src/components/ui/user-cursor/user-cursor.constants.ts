// mirrors chart-card CHART_COLORS / agent-computer-icon BOT_COLORS, copied so the folder stands alone
export const USER_CURSOR_COLORS = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
  lime: '#8ee000',
  mint: '#00d1b2',
  lavender: '#c27aff',
} as const

export const WHITE = '#ffffff'

// same path as illustration-cursor CURSOR_PATH, copied so the folder stands alone.
// Drawn in a 17×18 box with the tip at the top right; mirrored below so it points up-left.
export const ARROW_PATH =
  'M15.5036 3.11002L12.5357 15.4055C12.2666 16.5204 10.7637 16.7146 10.22 15.7049L7.4763 10.6094L2.00376 8.65488C0.915938 8.26638 0.891983 6.73663 1.96711 6.31426L13.8314 1.65328C14.7729 1.28341 15.741 2.12672 15.5036 3.11002Z'
export const ARROW_MIRROR = 'matrix(-1 0 0 1 17 0)'
// centroid and tip of the mirrored arrow, in path units
export const ARROW_CENTROID = { x: 7.37, y: 8.16 }
export const ARROW_TIP = { x: 2.1, y: 2.2 }
// the way the tip points at rotate(0), in degrees (screen y points down)
export const ARROW_HEADING = -131.5
// path units across the svg box, so the arrow fills about half of `size`
export const ARROW_VIEW = 28.5

// label top-left sits this far right of the arrow's centre, as a fraction of `size`
export const LABEL_GAP = 0.36

export const CURSOR_SPRING = { stiffness: 380, damping: 32, mass: 0.6 }
export const LABEL_SPRING = { stiffness: 220, damping: 26, mass: 0.7 }
// reduced motion: no lag worth noticing, no wobble
export const STIFF_SPRING = { stiffness: 1200, damping: 90, mass: 0.5 }

// px/s; slower than this keeps the current heading
export const HEADING_MIN_SPEED = 100
// px/s; slower drift than this leaves the tag tilt alone
export const TILT_MIN_SPEED = 15
// ms the arrow keeps its heading after the pointer stops
export const HOLD_MS = 150
// ms; smooths pointer velocity across events
export const VELOCITY_TAU = 30

export const EXIT = { duration: 0.09, ease: [0.23, 1, 0.32, 1] } as const
export const EXIT_SCALE = 0.85
