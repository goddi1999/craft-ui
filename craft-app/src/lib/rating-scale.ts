/**
 * The four answers of spaced repetition (FSRS, Anki): Again, Hard, Good, Easy.
 * Each one owns a quarter of a 0 to 1 level, Again at the bottom.
 */
export const RATINGS = [
  { id: 'again', label: 'Again', from: 0, to: 0.25 },
  { id: 'hard', label: 'Hard', from: 0.25, to: 0.5 },
  { id: 'good', label: 'Good', from: 0.5, to: 0.75 },
  { id: 'easy', label: 'Easy', from: 0.75, to: 1 },
] as const

export type Rating = (typeof RATINGS)[number]
export type RatingId = Rating['id']

/** How a level is read: as a percentage, or as one of the four ratings. */
export const LEVEL_SCALES = ['percent', 'rating'] as const
export type LevelScale = (typeof LEVEL_SCALES)[number]

/**
 * The rating a level from 0 to 1 falls in. A boundary belongs to the band below it, so the top
 * of a band still reads as that band, and 0 is Again.
 */
export function toRating(level: number): Rating {
  const index = Math.min(RATINGS.length - 1, Math.max(0, Math.ceil(level * RATINGS.length) - 1))
  return RATINGS[index]
}
