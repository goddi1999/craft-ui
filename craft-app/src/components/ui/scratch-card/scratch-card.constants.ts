/** A four-leaf clover on a 24 px grid, one leaf turned four times. */
export const LEAF =
  'M12 11.2C9.4 10 6.9 7.4 7.4 4.9 7.9 2.7 10.8 2.2 12 4.2c1.2-2 4.1-1.5 4.6.7.5 2.5-2 5.1-4.6 6.3Z'

/** Where the clovers lie on the card, in % of it, with their turn. */
export const PATTERN = [
  [6, 40, 12],
  [19, 78, 40],
  [22, 22, -14],
  [38, 52, 24],
  [44, 5, 8],
  [52, 88, -20],
  [62, 34, 30],
  [72, 72, 10],
  [80, 8, -26],
  [87, 44, 18],
  [97, 82, 36],
  [101, 18, 0],
] as const

/** Cells the foil is counted in. */
export const CELLS = { x: 32, y: 8 } as const
