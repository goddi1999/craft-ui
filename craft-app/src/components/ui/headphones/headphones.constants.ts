/** One finish: the shell, the lighter plate on each cup, the soft parts, the metal and the fabric. */
export const HEADPHONE_COLORS = {
  coral: {
    shell: '#c9483f',
    plate: '#ee9a86',
    cushion: '#bd4038',
    metal: '#f0b3a0',
    mesh: '#8a322d',
  },
  sand: {
    shell: '#dccbac',
    plate: '#ebdfc6',
    cushion: '#d2bf9b',
    metal: '#c9b48c',
    mesh: '#8c8782',
  },
  slate: {
    shell: '#8996a6',
    plate: '#b6bfca',
    cushion: '#78838f',
    metal: '#d0d5dc',
    mesh: '#5b6571',
  },
  sage: {
    shell: '#8fa68c',
    plate: '#b7c8b3',
    cushion: '#7c937a',
    metal: '#dadccf',
    mesh: '#596857',
  },
  midnight: {
    shell: '#2a3a63',
    plate: '#42568a',
    cushion: '#222f52',
    metal: '#bcc5db',
    mesh: '#141c33',
  },
  graphite: {
    shell: '#3b3e44',
    plate: '#50545b',
    cushion: '#2d2f34',
    metal: '#a3a9b1',
    mesh: '#1d1e21',
  },
} as const

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const HEADPHONE_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const HEADPHONE_LOOKS = ['colour', 'clay', 'wire', 'split'] as const

/** As worn, cups turned flat, taken apart, or nodding to a beat. */
export const HEADPHONE_STATES = ['whole', 'flat', 'apart', 'playing'] as const

/** Where the camera stands for each single view, in degrees. */
export const HEADPHONE_ANGLES = {
  angle: { turn: 34, lift: 12 },
  front: { turn: 0, lift: 0 },
  side: { turn: 90, lift: 0 },
  back: { turn: 180, lift: 0 },
} as const

/** The model sheet's four pictures, row by row. */
export const HEADPHONE_SHEET = ['front', 'side', 'back', 'angle'] as const
