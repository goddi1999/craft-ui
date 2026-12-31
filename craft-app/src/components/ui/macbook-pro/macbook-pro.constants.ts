/** Display sizes in inches, as the two models are called. */
export const MACBOOK_SIZES = ['14', '16'] as const

export const MACBOOK_FINISHES = ['space-black', 'silver'] as const

/**
 * Where the camera can go. `hero` is the open notebook from the front; the others move in on one
 * part, and set the lid as that part is best seen.
 */
export const MACBOOK_VIEWS = [
  'hero',
  'display',
  'keyboard',
  'ports-left',
  'ports-right',
  'lid',
  'closing',
  'size',
] as const

/** The two films: Apple's camera move in the dark, and the notebook that opens and wakes up. */
export const MACBOOK_FILMS = ['film', 'reveal'] as const

export const FINISH_NAMES = { 'space-black': 'Space Black', silver: 'Silver' } as const
