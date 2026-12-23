/** The pose sheet is drawn at 24 pictures a second; frame 1 is the start. */
export const SIT_FPS = 24

/** The eight drawings of the sheet, by frame. */
export const SIT_KEY_FRAMES = [1, 9, 15, 20, 24, 26, 32, 44] as const

export const SIT_KEY_NAMES: Record<(typeof SIT_KEY_FRAMES)[number], string> = {
  1: 'Stands',
  9: 'Takes off',
  15: 'In the air',
  20: 'Comes down',
  24: 'Lands',
  26: 'Sinks in',
  32: 'Rocks back',
  44: 'Sits',
}

/** The stool, in the buddy's units: it is 4.4 tall. The seat ends just above its bottom. */
export const SIT_STOOL = { height: 0.95, radius: 0.7, behind: 0.26 } as const
