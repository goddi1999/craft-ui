import type { KeyLayout } from './swipe-backspace.types'

/** The three upper rows. The third one lies between Shift and Backspace. */
export const ROWS: Record<KeyLayout, readonly [string, string, string]> = {
  letters: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
  symbols: ['1234567890', '-/:;()€&@', '.,?!\'"#'],
}

/** Small marks on the track for each word: the first is long, the others short. */
export const MARKS_PER_WORD = 4

export const HOME = { type: 'spring', duration: 0.32, bounce: 0 } as const
/** Ms between two keys that fade out or in. */
export const KEY_STAGGER = 15
