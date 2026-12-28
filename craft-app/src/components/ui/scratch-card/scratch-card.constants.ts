/** Light, ground and shade of the card. White small print keeps 4.5:1 on the lightest of them. */
export const TONES = {
  green: { light: '#177a4a', base: '#0d6a3d', shade: '#074526' },
  gold: { light: '#8d6a17', base: '#7d5c10', shade: '#574008' },
  graphite: { light: '#4a4d53', base: '#2e3135', shade: '#1b1d20' },
  copper: { light: '#b2532f', base: '#9b4322', shade: '#6f2c13' },
  blue: { light: '#3059d2', base: '#1f41bd', shade: '#122a86' },
} as const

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
