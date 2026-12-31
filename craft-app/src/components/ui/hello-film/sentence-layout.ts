export const SENTENCE_SIZE = 69.7
export const SENTENCE_ADVANCE = SENTENCE_SIZE * 0.6
/** The baseline, measured from the middle of the stage. */
export const SENTENCE_BASELINE = 25

/** Where the caret comes to rest: the camera grows around this point. */
const ANCHOR = 1493
const REST = 1488.4

/** When the block of each word lands. Two frames later the word stands there. */
const WORD_TIMES = [117, 121, 125, 128, 132, 136, 140]
/** From here on the letters belong to the morph, not to the sentence. */
export const MORPH_START = 168

export type SentenceWord = { text: string; at: number; left: number; right: number }

/**
 * Places the words so that the one before the last ends at the caret. That way a sentence of any
 * length hands over to the row of boxes without a jump.
 */
export function layOutSentence(words: readonly string[]): SentenceWord[] {
  const starts = words.map((_, i) => words.slice(0, i).reduce((sum, word) => sum + word.length + 1, 0))
  const keep = Math.max(0, words.length - 2)
  const end = starts[keep] + words[keep].length
  const x = (letters: number) => REST - ANCHOR + (letters - end) * SENTENCE_ADVANCE
  return words.map((text, i) => ({
    text,
    at: WORD_TIMES[i] ?? 117 + i * 3.8,
    left: x(starts[i]),
    right: x(starts[i] + text.length),
  }))
}

export const SENTENCE_TOP = -41
export const SENTENCE_BOTTOM = SENTENCE_TOP + 88
