import type { PaletteColor } from '@/lib/colors'

/** Every moment in this film is a frame number at this rate. */
export const FPS = 30
export const FILM_END = 300
/** The whole greeting stands here: shown when nothing may move. */
export const STILL_FRAME = 259

export const STAGE = { width: 1920, height: 1080 } as const

export const DEFAULT_ACCENT: PaletteColor = 'royal'

/** The greys belong to this film alone: the accent is the only colour that can change. */
export const INKS = {
  black: '#030303',
  ink: '#0c0e12',
  paper: '#e6e8ec',
  white: '#f5f5f7',
  code: '#e8e9ee',
  dimCode: '#6f7176',
  box: '#85878c',
  boxText: '#b4b6bb',
} as const

/** Font size of the code wall, before the camera scales it. A letter is 0.6 em wide. */
export const CODE_SIZE = 100
export const CODE_ADVANCE = 60

export const DEFAULT_WORDS = ['//', 'Never', 'make', 'people', 'always', 'speak', 'English'] as const
/** Which of the words is written in the accent. It becomes the code in front of the boxes. */
export const DEFAULT_HIGHLIGHT = 3

/** The greeting as Unicode code points, box by box. The gap in the middle is the comma and space. */
export const HEX_CODES = ['68', '65', '6C', '6C', '6F', '', '', '77', '6F', '72', '6C', '64'] as const
