import type { BudgetCategory, BudgetDonutView } from './budget-donut.types'

export const DEFAULT_BUDGET: readonly BudgetCategory[] = [
  { name: 'Housing', amount: 144, hue: '#3d7bff' },
  { name: 'Food', amount: 61, hue: '#c86ff0' },
  { name: 'Transport', amount: 29, hue: '#ffb224' },
  { name: 'Fun', amount: 32, hue: '#34c759' },
  { name: 'Savings', amount: 93, hue: '#38bdf8' },
]

export const VIEWS: readonly BudgetDonutView[] = ['3D', 'Flat']

/** Card and drawing size. The drawing is the same height in both views. */
export const W = 360
export const PLOT = 320
export const H = 204
export const CX = PLOT / 2
export const CY = H / 2

/* each pair is [Flat, 3D] */
export const BIG = [92, 130] as const /* outer radius */
export const TILT = [1, 0.6] as const /* 1 is straight down */
export const ROUND = [8, 10] as const /* a slice's corners */

export const GAP = 5 /* air between two slices */
export const SWELL = 7 /* Flat: how far a picked slice grows outward */
export const LIFT_OUT = 16 /* 3D: how far it moves out along its middle */
/* and how far up at the back; a slice at the front only comes forward,
   or the two would cancel and it would hardly move */
export const LIFT_UP = 12
export const DROP = 46 /* 3D: px the slices fall from on first view */

export const DEPTH = 24
export const HOLE = 68

/** Spring stiffness and damping per channel. */
export const SPRINGS = {
  lift: [320, 22], // zeta 0.61: up a touch past its mark, then settles
  hover: [500, 40],
  drop: [260, 20],
  tip: [40, 12.6], // critically damped: a ring tipping past flat would look broken
  rise: [190, 17],
} as const

export const formatDollars = (n: number) => `$${n.toLocaleString('en-US')}`
