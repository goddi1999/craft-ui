import type { TranscriptSegment } from './agent-chat.types'

export type HeardWord = { word: string; segment: number }

/** One segment's share of a dictation: the words heard, and its tidied text if it was heard whole. */
export type DictationPart = { segment: number; words: string[]; clean: string | null }

/** Every heard word in order, tagged with the segment it belongs to. */
export function heardWords(transcript: readonly TranscriptSegment[]): HeardWord[] {
  return transcript.flatMap((segment, index) =>
    segment.heard.split(' ').map((word) => ({ word, segment: index })),
  )
}

/**
 * The words from `from` to `to`, grouped by segment. Only a segment heard from its
 * first word to its last gets tidied; one cut off at either end stays as heard.
 */
export function dictationParts(
  transcript: readonly TranscriptSegment[],
  words: readonly HeardWord[],
  from: number,
  to: number,
): DictationPart[] {
  const parts: DictationPart[] = []
  for (const { word, segment } of words.slice(from, to)) {
    const part = parts.at(-1)
    if (part?.segment === segment) part.words.push(word)
    else parts.push({ segment, words: [word], clean: null })
  }
  for (const part of parts) {
    const { heard, clean } = transcript[part.segment]
    if (part.words.length === heard.split(' ').length && clean !== heard) part.clean = clean
  }
  return parts
}

/** The dictation as it reads once tidied. */
export const tidiedText = (parts: readonly DictationPart[]) =>
  parts.map((part) => part.clean ?? part.words.join(' ')).join(' ')

/** Appends with a single space between, whatever the first part ends with. */
export const joinText = (before: string, after: string) =>
  [before.trimEnd(), after].filter(Boolean).join(' ')
