/**
 * Four colours, each red, green and blue from 0 to 1. Around a ring they lie left, top, right and
 * bottom; down a band from the top they follow each other.
 */
export type WavePalette = readonly [WaveColour, WaveColour, WaveColour, WaveColour]
export type WaveColour = readonly [red: number, green: number, blue: number]

export type WaveTint = 'sky' | 'aurora' | 'ember'
export type WaveOrigin = 'trigger' | 'top'
export type WaveMotion = 'glass' | 'bouncy' | 'calm' | 'sharp'
export type WaveEaseName = 'quint' | 'expo' | 'drawer' | 'in-out' | 'linear'
/** The four numbers of a CSS `cubic-bezier()`. */
export type WaveCurve = readonly [x1: number, y1: number, x2: number, y2: number]

/** How a wave moves. Each one can be set on its own. */
export type WaveSettings = {
  /** The speed of the front on its way: a name, or the numbers of a `cubic-bezier()`. */
  ease: WaveEaseName | WaveCurve
  /** How long the front takes across the screen, in ms. */
  duration: number
  /** How far the page is drawn towards the trigger before the wave leaves, in px. 0: not at all. */
  pull: number
  /** How far the page bends outwards at the front, in px. 0: it stays flat. */
  bend: number
  /** How much the page swings back after it was bent, from 0 to 1. */
  bounce: number
  /** How soft the page is at the front, in px. */
  blur: number
  /** How strong the colour is, from 0 to 1. */
  colour: number
  /** How many specks fly out with the ring. */
  dust: number
}

export type WaveOptions = Partial<WaveSettings> & {
  /** Turns the page: a state update or a navigation. It has to be done when it returns. */
  change: () => void
  /**
   * What was pressed. A ring opens from it, or, with `from: 'top'`, the wave is furthest along in
   * line with it.
   */
  trigger: Element
  /** @default 'trigger' */
  from?: WaveOrigin
  /** A set of settings that go together. Any of them can still be given on its own. */
  motion?: WaveMotion
  /** @default 'sky' */
  tint?: WaveTint
}

/** The front of the wave: a circle that grows. All in CSS pixels from the top left. */
export type WaveFront = {
  x: number
  y: number
  /** Its radius when it starts and when it has left the screen. */
  start: number
  end: number
}

/** Everything that changes from frame to frame. */
export type WaveMoment = {
  /** Of the front, in px. */
  radius: number
  /** 0 to 1 across the screen. */
  travel: number
  /** The colour: 0 before the wave leaves, 1 while it crosses, then down to 0. */
  glow: number
  /** How soft the page is at the front, in px. */
  blur: number
  /** How far the page moves, in px: out at the front, and in towards the trigger. */
  bend: number
  pull: number
}
