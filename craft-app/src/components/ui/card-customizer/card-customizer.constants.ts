import type { CardColor } from './card-customizer.types'

// read off the reference: five rows of hues, then earth tones, navy and black
export const CARD_COLORS: CardColor[] = [
  { value: '#e8175d', label: 'Crimson' },
  { value: '#ec1f8e', label: 'Pink' },
  { value: '#d41de8', label: 'Magenta' },
  { value: '#9a40f0', label: 'Purple' },
  { value: '#5a3ef0', label: 'Indigo' },
  { value: '#1a7ef2', label: 'Blue' },
  { value: '#15b8f2', label: 'Sky' },
  { value: '#0fb0d8', label: 'Cyan' },
  { value: '#10cdbd', label: 'Teal' },
  { value: '#0fd07f', label: 'Emerald' },
  { value: '#12e84a', label: 'Green' },
  { value: '#7bdd12', label: 'Lime' },
  { value: '#e7b70c', label: 'Amber' },
  { value: '#f0950c', label: 'Orange' },
  { value: '#ea5e0b', label: 'Tangerine' },
  { value: '#e81a3f', label: 'Red' },
  { value: '#c8b04c', label: 'Khaki' },
  { value: '#bf8752', label: 'Tan' },
  { value: '#0f3b6a', label: 'Navy' },
  { value: '#121212', label: 'Black' },
]

export const DEFAULT_COLOR = '#12e84a'
export const COLUMNS = 5

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
// the card slides up as the grid opens under it, about 250 ms in the reference at 30 fps
export const LAYOUT_TRANSITION = { type: 'spring', duration: 0.32, bounce: 0 } as const
// swatches come in a row at a time, top first
export const ROW_STAGGER = 0.035
export const SWATCH_IN = 0.2
// the recolour takes about 4 frames at 30 fps
export const RECOLOR_MS = 140
export const COPIED_MS = 1400
