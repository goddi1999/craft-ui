/** One finish: the case, the dial, the hands and marks, the metal, and the second hand. */
export const CLOCK_COLORS = {
  coral: { shell: '#c9483f', face: '#f7f1e6', hand: '#2b2d31', trim: '#e3d3b8', accent: '#c9483f' },
  mint: { shell: '#8fc9b5', face: '#f7f3ea', hand: '#2b2d31', trim: '#d9dde0', accent: '#e0563f' },
  butter: {
    shell: '#f0c75e',
    face: '#fbf6e8',
    hand: '#3a3226',
    trim: '#d8d2c4',
    accent: '#d2552f',
  },
  sky: { shell: '#7fa8d9', face: '#f5f6f8', hand: '#243049', trim: '#d5dbe4', accent: '#e0563f' },
  cream: { shell: '#e9e4d8', face: '#faf7f0', hand: '#2b2d31', trim: '#c9b48c', accent: '#c9483f' },
  graphite: {
    shell: '#3b3e44',
    face: '#e9e6df',
    hand: '#1d1e21',
    trim: '#a3a9b1',
    accent: '#f2b84b',
  },
} as const

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const CLOCK_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const CLOCK_LOOKS = ['colour', 'clay', 'wire', 'split'] as const

/** At rest, taken apart, ticking, or ringing. */
export const CLOCK_STATES = ['whole', 'apart', 'ticking', 'ringing'] as const

/** Where the camera stands for each single view, in degrees. */
export const CLOCK_ANGLES = {
  angle: { turn: 30, lift: 12 },
  front: { turn: 0, lift: 0 },
  side: { turn: 90, lift: 0 },
  back: { turn: 180, lift: 0 },
} as const

/** The model sheet's four pictures, row by row. */
export const CLOCK_SHEET = ['front', 'side', 'back', 'angle'] as const
