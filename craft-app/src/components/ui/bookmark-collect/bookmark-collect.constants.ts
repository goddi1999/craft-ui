import { PALETTE } from '@/lib/colors'

/** The phone screen, in px. Every position below is in this space. */
export const SCREEN = { width: 232, height: 472 } as const
export const CARD = 116

/** Where each card sits when it is the newest, top to bottom in a zigzag (card centres). */
export const SPOTS = [
  [78, 70],
  [134, 96],
  [82, 122],
  [146, 148],
  [96, 174],
  [150, 200],
  [84, 226],
  [140, 252],
  [100, 278],
  [148, 304],
  [114, 330],
] as const

/** Older cards recede toward this point and shrink by depth. */
export const VANISH = [90, 24] as const
export const DEPTH = 0.16

/** The small bookmark: size, and its centre where it pops in and where it ends. */
export const MARK = { width: 34, x: 116, low: 434, high: 236 } as const

/** Cards that rush past the viewer during the pull: start centre, size, card index. */
export const STREAKS = [
  [40, -40, 130, 3],
  [190, -30, 150, 7],
  [120, -70, 110, 1],
  [-10, 60, 140, 12],
  [240, 90, 126, 5],
  [70, 10, 96, 9],
  [170, 30, 160, 2],
  [20, 150, 118, 13],
  [220, 170, 104, 0],
  [110, -50, 170, 6],
  [-20, -10, 138, 10],
  [250, 10, 112, 4],
  [60, 110, 90, 8],
  [180, 120, 144, 11],
  [130, 40, 100, 3],
  [30, 200, 126, 7],
  [200, -60, 150, 1],
  [0, 0, 120, 5],
  [150, -20, 134, 12],
  [90, 80, 108, 0],
  [230, 60, 140, 9],
  [50, -60, 124, 6],
] as const

/** The run, in ms from the click. */
export const TIME = {
  /** The splash bookmark winds up, then swells until the screen is black. */
  windUp: 110,
  swell: 300,
  /** The first card stands alone, then the others cascade in on top of it. */
  firstCard: 310,
  cascade: 1250,
  land: 260,
  recede: 300,
  mark: 2650,
  markPop: 340,
  /** Everything before this is the stack, everything after it the pull. */
  pull: 3450,
  leave: 380,
  streaks: 3640,
  streak: 700,
  rise: 4200,
  riseFor: 1500,
  end: 6100,
} as const

/** Gap before the next one, first and last, in ms: both cascades speed up as they go. */
export const CASCADE_GAP = [170, 70] as const
export const LEAVE_GAP = [110, 45] as const
export const STREAK_GAP = [90, 45] as const

/** How far things go beyond the plain path from A to B. */
export const PUSH = {
  /** Depth the resting stack keeps drifting back, so the hold is never frozen. */
  drift: 0.45,
  /** Sideways bow of a flying card, in px. */
  cardBow: 22,
  streakBow: 30,
  /** Stretch and blur (px) of a stack card at full speed. */
  stretch: 0.7,
  blur: 3,
  /** The bookmark: sink before it rises (px), bulge per gulp, and how much it has grown. */
  sink: 12,
  gulp: 0.2,
  grown: 0.14,
} as const

/** Default card art: two-stop gradients of studio palette colours. */
export const CARD_ART = [
  [PALETTE.orange, PALETTE.pink],
  [PALETTE.blue, PALETTE.purple],
  [PALETTE.green, PALETTE.turquoise],
  [PALETTE.amber, PALETTE.red],
  [PALETTE.lavender, PALETTE.blue],
  [PALETTE.mint, PALETTE.lime],
  [PALETTE.red, PALETTE.orange],
  [PALETTE.purple, PALETTE.pink],
  [PALETTE.turquoise, PALETTE.blue],
  [PALETTE.pink, PALETTE.amber],
  [PALETTE.lime, PALETTE.green],
  [PALETTE.blue, PALETTE.mint],
  [PALETTE.orange, PALETTE.amber],
  [PALETTE.lavender, PALETTE.red],
] as const
