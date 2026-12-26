import { STRETCH_SPRING } from './stretch-word.constants'
import type { StretchWordItem } from './stretch-word.types'

export const toItem = (word: string | StretchWordItem): StretchWordItem =>
  typeof word === 'string' ? { text: word } : word

/** Keeps an index inside the list, counting back from the end for negatives. */
export const wrap = (index: number, length: number) => ((index % length) + length) % length

/** Layout width with fractions, untouched by any transform on the way up. */
export const widthOf = (el: HTMLElement) => parseFloat(getComputedStyle(el).width)

/** The same curve played faster or slower. */
export const springAt = (speed: number) => ({
  type: 'spring' as const,
  stiffness: STRETCH_SPRING.stiffness * speed ** 2,
  damping: STRETCH_SPRING.damping * speed,
})
