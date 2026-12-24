/** One finish: the shell, the face buttons, the rubber of the sticks, and the trim. */
export const CONTROLLER_COLORS = {
  graphite: { shell: '#34373d', button: '#5d626b', stick: '#1c1d20', trim: '#7d838c' },
  bone: { shell: '#e9e4d8', button: '#e0704f', stick: '#2b2d31', trim: '#bdb7a8' },
  coral: { shell: '#c9483f', button: '#f3d9c8', stick: '#5a1f1b', trim: '#ee9a86' },
  slate: { shell: '#8996a6', button: '#e8ecf1', stick: '#3d4651', trim: '#b6bfca' },
  sage: { shell: '#8fa68c', button: '#f0ead8', stick: '#3f4b3e', trim: '#b7c8b3' },
  midnight: { shell: '#2a3a63', button: '#f2b84b', stick: '#141c33', trim: '#5b6fa3' },
} as const

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const CONTROLLER_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const CONTROLLER_LOOKS = ['colour', 'clay', 'wire', 'split'] as const

/** At rest, taken apart, played, or rumbling. */
export const CONTROLLER_STATES = ['whole', 'apart', 'playing', 'rumble'] as const

/** Where the camera stands for each single view, in degrees. */
export const CONTROLLER_ANGLES = {
  angle: { turn: 32, lift: 16 },
  front: { turn: 0, lift: 0 },
  side: { turn: 90, lift: 0 },
  back: { turn: 180, lift: 0 },
} as const

/** The model sheet's four pictures, row by row. */
export const CONTROLLER_SHEET = ['front', 'side', 'back', 'angle'] as const
