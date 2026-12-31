export const SLIDE_DURATION = 6150

/** A slide change takes one second, however far it goes. */
export const CHANGE_DURATION = 1000

/** Halfway through the change the next clip starts and the last one goes back to its start. */
export const MEDIA_DELAY = CHANGE_DURATION / 2

/** How long after our own scroll the browser may still report it, in ms. */
export const SETTLE_DELAY = 150

/** How far a caption drifts, in px, while its card moves by one place. */
export const CAPTION_DRIFT = 162

export type IntroPart =
  'controls' | 'drop' | 'pill' | 'pill-bubble' | 'button' | 'button-bubble' | 'dot'

type IntroMove = {
  part: IntroPart
  /** The CSS variable the spring writes, without the dashes. */
  name: string
  from: number | 'centre'
  /** `own` is the part's measured width. */
  to: number | 'own'
  /** Start in seconds. */
  at: number
  stiffness: number
  damping: number
}

/** The controls' entrance: a drop falls up from below, stretches and splits in two. */
export const INTRO_MOVES: readonly IntroMove[] = [
  { part: 'controls', name: 'y', from: 180, to: 0, at: 0.03, stiffness: 100, damping: 8 },

  { part: 'drop', name: 'scale', from: 1.3, to: 0.8, at: 0.02, stiffness: 157.9, damping: 25.1 },
  { part: 'drop', name: 'x', from: -15, to: -28, at: 0.05, stiffness: 100, damping: 8 },
  { part: 'drop', name: 'width', from: 30, to: 56, at: 0.05, stiffness: 100, damping: 8 },
  { part: 'drop', name: 'height', from: 80, to: 56, at: 0.15, stiffness: 100, damping: 8 },

  { part: 'pill', name: 'x', from: 'centre', to: 0, at: 0.5, stiffness: 100, damping: 20 },
  { part: 'pill', name: 'intro', from: 0, to: 1, at: 0.74, stiffness: 200, damping: 20 },
  {
    part: 'pill-bubble',
    name: 'scale',
    from: 1.3,
    to: 1,
    at: 0.3,
    stiffness: 438.6,
    damping: 41.9,
  },
  { part: 'pill-bubble', name: 'width', from: 40, to: 'own', at: 0.5, stiffness: 100, damping: 10 },
  { part: 'pill-bubble', name: 'height', from: 36, to: 56, at: 0.7, stiffness: 100, damping: 10 },
  { part: 'pill-bubble', name: 'alpha', from: 0, to: 1, at: 1, stiffness: 100, damping: 20 },

  { part: 'button', name: 'x', from: 'centre', to: 0, at: 0.54, stiffness: 100, damping: 20 },
  {
    part: 'button-bubble',
    name: 'scale',
    from: 0,
    to: 1,
    at: 0.54,
    stiffness: 93.4,
    damping: 19.3,
  },
  {
    part: 'button-bubble',
    name: 'width',
    from: 80,
    to: 'own',
    at: 0.7,
    stiffness: 100,
    damping: 10,
  },
  { part: 'button-bubble', name: 'height', from: 36, to: 56, at: 0.7, stiffness: 100, damping: 10 },
  { part: 'button-bubble', name: 'alpha', from: 0, to: 1, at: 1, stiffness: 100, damping: 20 },

  { part: 'dot', name: 'x', from: 36, to: 0, at: 0.74, stiffness: 200, damping: 20 },
]

/** Each dot starts a little after the one before it, in seconds. */
export const DOT_STAGGER = 0.02

/** The drop is gone once the pill has taken its place, in ms. */
export const DROP_LIFETIME = 520
