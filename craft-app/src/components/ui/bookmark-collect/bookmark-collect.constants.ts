export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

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

/** The small bookmark: where it pops in and where it ends, centre x/y. */
export const ICON_START = [116, 410] as const
export const ICON_END = [116, 236] as const

/** Card art from the app palette: two-stop gradients. */
export const CARD_ART = [
  ['#f08a24', '#e152b0'],
  ['#3b93f0', '#8b5cf6'],
  ['#3ecf8e', '#2fbfa0'],
  ['#f0b429', '#e8483f'],
  ['#c27aff', '#3b93f0'],
  ['#00d1b2', '#8ee000'],
  ['#e8483f', '#f08a24'],
  ['#8b5cf6', '#e152b0'],
  ['#2fbfa0', '#3b93f0'],
  ['#e152b0', '#f0b429'],
  ['#8ee000', '#3ecf8e'],
  ['#3b93f0', '#00d1b2'],
  ['#f08a24', '#f0b429'],
  ['#c27aff', '#e8483f'],
] as const

/** Streak cards that warp in during the pull: start centre, size, art index. */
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
