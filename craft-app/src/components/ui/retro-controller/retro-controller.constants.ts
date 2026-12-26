/** The shell: light bone as in the reference, a mid grey, or dark. */
export const RETRO_CONTROLLER_BODIES = ['bone', 'stone', 'graphite'] as const

/** The four face buttons: blue, red, yellow and green, softer tints of them, or greys. */
export const RETRO_CONTROLLER_BUTTON_SETS = ['classic', 'soft', 'mono'] as const

/** Straight on, lying tilted, or tilted with every part lifted off. */
export const RETRO_CONTROLLER_VIEWS = ['front', 'tilted', 'apart'] as const

/** Everything that can be pressed: the cross pad's four ways, the two pills and the four buttons. */
export const RETRO_CONTROLLER_BUTTONS = [
  'up',
  'down',
  'left',
  'right',
  'select',
  'start',
  'x',
  'a',
  'b',
  'y',
] as const

/** Names for screen readers. `select` and `start` are also printed under the pills. */
export const RETRO_CONTROLLER_LABELS = {
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
  select: 'Select',
  start: 'Start',
  x: 'X',
  a: 'A',
  b: 'B',
  y: 'Y',
} as const

/**
 * Where the camera stands for each view: degrees round the pad and below its face, and how much
 * wider and taller the picture has to be for the pad to fit.
 */
export const RETRO_CONTROLLER_ANGLES = {
  front: { turn: 0, lift: 0, wide: 1, tall: 1 },
  tilted: { turn: -24, lift: 36, wide: 1.06, tall: 1.2 },
  apart: { turn: 18, lift: 54, wide: 1.05, tall: 1.62 },
} as const

/** The custom properties the 3D scene paints with, by material. */
export const RETRO_CONTROLLER_TOKENS = {
  body: '--retro-pad-body',
  ink: '--retro-pad-ink',
  control: '--retro-pad-control',
  mark: '--retro-pad-control-mark',
  face: '--retro-pad-face',
  faceInk: '--retro-pad-face-ink',
  plate: '--retro-pad-plate',
  x: '--retro-pad-x',
  a: '--retro-pad-a',
  b: '--retro-pad-b',
  y: '--retro-pad-y',
} as const

/** Milliseconds a press from the keyboard or a screen reader holds the button down. */
export const RETRO_CONTROLLER_TAP = 160
