/*
 * Every measure of the pad, taken from the reference picture. The unit is the radius of the round
 * ends. X runs to the right, Y up, Z out of the face towards the viewer; the back lies at Z = 0.
 */

/** The shell: two round ends, joined by a bar that is flush at the top and waisted below. */
export const BODY = {
  /** Middle of each round end, left and right of the centre. */
  end: 1.37,
  radius: 1,
  /** The bar's lower edge, and the radius of the hollow where it runs into the ends. */
  waist: -0.75,
  fillet: 0.35,
  /** Thickness, and how far the edges are rounded over. */
  depth: 0.46,
  bevel: 0.13,
} as const

/** Z of the shell's face. */
export const FACE = BODY.depth

/** The round hollow on the left that the cross pad sits in. */
export const DISH = { x: -BODY.end, y: 0.02, radius: 0.58, sink: 0.07, thick: 0.2 } as const

/** The cross pad: arm length and half its width, both from the middle. */
export const CROSS = { arm: 0.4, half: 0.125, corner: 0.035, rise: 0.05, bevel: 0.035 } as const
/** Degrees the cross tips when one way is pressed. */
export const CROSS_TIP = 9

/** The two slanted pills in the middle. */
export const PILL = {
  y: -0.1,
  x: { select: -0.32, start: 0.2 },
  half: 0.13,
  radius: 0.082,
  slant: 38,
  rise: 0.075,
  travel: 0.04,
  /** The printed word under each pill. */
  label: { y: -0.43, height: 0.115 },
} as const

/** The dark round field on the right. */
export const FIELD = { x: BODY.end, y: 0, radius: 0.865, rise: 0.02 } as const

/** The four buttons, from the field's middle. X and Y share one plate, A and B the other. */
export const BUTTON = {
  radius: 0.19,
  rise: 0.095,
  travel: 0.06,
  at: {
    x: [-0.03, 0.37],
    a: [0.42, 0.05],
    b: [0.04, -0.34],
    y: [-0.43, -0.01],
  },
  /** Where each letter is printed on the field. */
  letter: {
    x: [0.21, 0.62],
    a: [0.68, 0.32],
    b: [-0.22, -0.6],
    y: [-0.69, -0.28],
  },
  letterHeight: 0.2,
} as const

/** The plates under the buttons: stadiums round two button middles. */
export const PLATE = {
  radius: 0.242,
  rise: 0.03,
  pairs: [
    ['y', 'x'],
    ['b', 'a'],
  ],
} as const

/** The printed words at the top of the shell. */
export const WORDMARK = { x: -0.15, y: 0.64, height: 0.44 } as const

/** How far each part lifts off the shell when the pad is taken apart. */
export const APART = {
  body: 0,
  dish: -0.7,
  cross: 1.1,
  pill: 0.75,
  pillLabel: 0.3,
  wordmark: 0.3,
  field: 0.5,
  letter: 0.8,
  plate: 1.15,
  button: 1.75,
} as const
