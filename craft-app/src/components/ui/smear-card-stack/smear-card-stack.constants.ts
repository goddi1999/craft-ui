// timings measured off a 60 fps Origami recording, stepped at 30 fps

/** The smear: thin card-shaped layers, far end first, that fan out between rest and the card. */
export const TRAIL_LAYERS = 30
/** Far end to the card: yellow, orange, pink, lilac, cyan, mint, lime. */
export const TRAIL_STOPS = [
  '#ffd000',
  '#ff9a52',
  '#ff8ad8',
  '#f3a8ff',
  '#bfe3ff',
  '#14fbff',
  '#16ffc8',
  '#b6ff1f',
] as const
/** The far end of the smear is this much narrower than the card. */
export const TRAIL_TAPER = 0.16

/** A pull eases out towards this share of the card's height. */
export const PULL_MAX = 0.62
/** Degrees the card tilts back per px of pull, and the most it tilts. */
export const PULL_TILT = 0.14
export const PULL_TILT_MAX = 20

/** Degrees the card turns per px of sideways drag. */
export const DRAG_ROTATE = 0.045
export const DRAG_TURN = 0.08
export const DRAG_TURN_MAX = 32

export const AXIS_LOCK_PX = 6
export const TAP_PX = 5
/** px/s of sideways flick that sends a card off however short the drag. */
export const THROW_VELOCITY = 650

/** Off-screen in about 0.4 s, no bounce. */
export const THROW_SPRING = { type: 'spring', duration: 0.5, bounce: 0 } as const
/** The next card turns over a beat after the throw and settles in about 0.5 s. */
export const FLIP_SPRING = { type: 'spring', duration: 0.55, bounce: 0.18, delay: 0.16 } as const
/** Let go of a pull: back in about 0.35 s, overshooting a touch. */
export const RETURN_SPRING = { type: 'spring', duration: 0.45, bounce: 0.3 } as const
/** Keyboard smear: a quick pull before the same return. */
export const PULSE_SPRING = { type: 'spring', duration: 0.3, bounce: 0 } as const
export const PULSE_PULL = 0.42

/** Backs step through the hues: pink, salmon, orange, yellow, lime, green, mint, cyan… */
export const BACK_HUE_START = 345
export const BACK_HUE_STEP = 22
