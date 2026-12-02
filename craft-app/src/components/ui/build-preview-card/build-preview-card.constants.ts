import type { CodeLine, WireBox } from './build-preview-card.types'

// read from the reference at 15–30 fps: a token about every 5 frames at 60 fps, a short beat at
// each line break, ~7.5 s of typing; the row slides in ~0.42 s; a wireframe box every ~0.8 s,
// growing from its corner in ~0.3 s, dashed for a beat, then solid and grey.
export const TOKEN_MS = 85
export const LINE_MS = 90
export const HOLD_CODE_MS = 450
export const SLIDE_S = 0.44
export const BOX_DELAY_S = 0.5
export const BOX_EVERY_S = 0.8
export const HOLD_PREVIEW_MS = 900
export const PAUSE_EMPTY_MS = 600

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)'

export const PEEK = 56
export const GAP = 20
export const LINE_PITCH = 20
export const INDENT = 14
// the line being typed never goes below this row; earlier lines scroll up
export const FOLLOW_ROW = 8

export const TONES = {
  teal: '#a3e5dc',
  blue: '#bcd4f8',
  pale: '#e3ecfb',
  dot: '#c8c8cd',
} as const
export const DOTS = ['#d8283e', '#2a5bd7', '#1b957a'] as const
export const DASH_BLUE = '#2f5fd6'
export const SETTLED = '#e1e3e8'

export const DEFAULT_BOXES: WireBox[] = [
  { x: 1, y: 1, width: 166, height: 28, radius: 14 },
  { x: 183, y: 1, width: 156, height: 230, radius: 14 },
  { x: 1, y: 42, width: 70, height: 24, radius: 12 },
  { x: 1, y: 80, width: 166, height: 150, radius: 14 },
]

const t = (tone: 'teal' | 'blue' | 'pale', width: number) => ({ tone, width })
const dot = { tone: 'dot' } as const

export const DEFAULT_CODE: CodeLine[] = [
  { indent: 0, tokens: [t('teal', 46), dot] },
  { indent: 1, tokens: [t('pale', 52), t('pale', 18), t('blue', 28), t('teal', 14)] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [t('teal', 40), dot] },
  { indent: 1, tokens: [t('blue', 30), t('pale', 34), t('blue', 18), t('teal', 34), t('pale', 60)] },
  { indent: 1, tokens: [t('pale', 30), t('teal', 70)] },
  { indent: 0, tokens: [] },
  { indent: 1, tokens: [t('pale', 64), t('teal', 48), dot] },
  { indent: 2, tokens: [t('pale', 36), dot] },
  { indent: 3, tokens: [t('pale', 52)] },
  { indent: 3, tokens: [t('pale', 84)] },
  { indent: 3, tokens: [t('pale', 94)] },
  { indent: 2, tokens: [dot] },
  { indent: 1, tokens: [dot] },
  { indent: 0, tokens: [] },
  { indent: 1, tokens: [t('teal', 28), t('blue', 46), dot] },
  { indent: 2, tokens: [t('blue', 22), t('blue', 18), t('pale', 40)] },
  { indent: 2, tokens: [t('pale', 34)] },
  { indent: 1, tokens: [dot] },
  { indent: 0, tokens: [] },
  { indent: 1, tokens: [t('blue', 12), t('teal', 18), t('pale', 62), t('blue', 20), t('pale', 40)] },
  { indent: 2, tokens: [t('pale', 52)] },
  { indent: 1, tokens: [dot] },
  { indent: 0, tokens: [t('teal', 24), dot] },
]
