import { track } from '@/lib/film'

export const GREETING_SIZE = 419

export type GreetingLine = {
  text: string
  baseline: number
  /** Where every letter begins, and the last one ends: display type is set tighter than the font. */
  stops: number[]
  /** When each letter is there: the caret has just passed it. */
  shown: readonly number[]
  /** When its guides begin to draw. */
  guides: number
}

export const GREETING: readonly [GreetingLine, GreetingLine] = [
  { text: 'Hola,', baseline: 480, stops: [220, 506, 754, 851, 1098, 1162], shown: [240.6, 241.7, 242.8, 243.6, 237], guides: 239.5 },
  { text: 'mundo', baseline: 920, stops: [214, 564, 798, 1037, 1272, 1500], shown: [246.6, 247.6, 248.8, 249.8, 250.6], guides: 245.5 },
]

/** The first line makes room for the mark in front of it. */
export const firstLineShift = track([231, 0], [252, 0], [253, 12], [254, 42], [255, 71], [256, 88], [257, 100], [258, 107])
