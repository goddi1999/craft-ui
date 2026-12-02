// every size is in cqw of the deck's width, measured off a 1400 px wide screen recording

/** Card box: 925 × 642 at x 238, centred 508 px down. */
export const CARD_W = 66.1
export const CARD_H = 45.9
export const CARD_LEFT = 17
export const CARD_CENTER_Y = 36.3
export const IMAGE_H = 27.5

/** Each card behind is 0.92 × the one in front and shows a 29 px strip that shrinks by 0.9 a step. */
export const STACK_SCALE = 0.92
export const STACK_STEP = 0.045
export const STACK_STEP_DECAY = 0.9
/** Cards further than this behind fade out. */
export const STACK_VISIBLE = 9
/** How much the cards behind wash out towards the page colour, per step. */
export const STACK_HAZE = 0.07
export const STACK_HAZE_MAX = 0.45
/** Degrees the front card leans as it drops into the pile below. */
export const STACK_LEAN = 7

/** One wheel notch (100 px of delta) moves about one card; it settles on a card after a pause. */
export const WHEEL_PER_CARD = 110
export const WHEEL_SETTLE_MS = 140
export const DECK_SPRING = { type: 'spring', stiffness: 320, damping: 36, mass: 0.9 } as const

/** Timeline: ticks between 230 and 783 px down, 40 px from the right edge. */
export const TIMELINE_TOP = 16.4
export const TIMELINE_BOTTOM = 55.9
export const ACCENT = '#e2561b'

/** The list preview sits up and to the right of the cursor and trails it on a spring. */
export const PREVIEW_W = 27.5
export const PREVIEW_OFFSET_X = 2.5
export const PREVIEW_OFFSET_Y = -4.8
export const PREVIEW_SPRING = { stiffness: 380, damping: 32, mass: 0.6 } as const

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export type DeckTheme = {
  page: string
  card: string
  title: string
  muted: string
  faint: string
  tick: string
  rule: string
  rowHover: string
  pill: string
  pillActive: string
}

export const THEMES: Record<'light' | 'dark', DeckTheme> = {
  light: {
    page: '#f4f3ef',
    card: '#efede9',
    title: '#1f1f1e',
    muted: '#76746f',
    faint: '#a3a19c',
    tick: '#c6c4bf',
    rule: '#e3e1dc',
    rowHover: '#ebe9e4',
    pill: '#ebe9e4',
    pillActive: '#ffffff',
  },
  dark: {
    page: '#0d0d0d',
    card: '#1b1b1a',
    title: '#ececea',
    muted: '#8d8b86',
    faint: '#5f5d59',
    tick: '#3a3936',
    rule: '#232321',
    rowHover: '#191918',
    pill: '#1c1c1b',
    pillActive: '#323230',
  },
}
