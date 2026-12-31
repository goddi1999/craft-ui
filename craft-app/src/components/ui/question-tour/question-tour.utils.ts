import type { Criterion } from './question-tour.types'

/** Lower case, one kind of space and dash: enough for the demo, no typo tolerance. */
export const plain = (text: string) =>
  text
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[\s\u00a0-]+/g, ' ')
    .trim()

/** Splits at spaces, but not at a no-break space, as the blank does. */
const toWords = (text: string) => text.split(/[^\S\u00a0]+/).filter(Boolean)

/** The sentence with the keyword glued by no-break spaces, its words, and where the keyword is. */
export function withKeyword(sentence: string, keyword: string) {
  // a sentence may start with the keyword, so its case can differ; the sentence keeps its own
  const at = sentence.toLowerCase().indexOf(keyword.toLowerCase())
  if (at < 0) return { text: sentence, words: toWords(sentence), index: null }
  const end = at + keyword.length
  const glued = sentence.slice(at, end).replace(/ /g, '\u00a0')
  const text = sentence.slice(0, at) + glued + sentence.slice(end)
  const words = toWords(text)
  const index = words.findIndex((word) => word.includes(glued))
  return { text, words, index: index < 0 ? null : index }
}

export function sameSet(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((item) => b.includes(item))
}

/** Which criteria a text meets: a criterion counts once all its terms, or a variant of each, appear. */
export function gradeText(text: string, criteria: readonly Criterion[]) {
  const said = plain(text)
  return criteria.map((criterion) => ({
    criterion,
    met: criterion.required_terms.every(({ term, variants }) =>
      [term, ...variants].some((word) => said.includes(plain(word))),
    ),
  }))
}

/** Same order on every render, but the right answers are not always first. */
export function mixed<T>(items: readonly T[]) {
  return items
    .map((item, i) => ({ item, key: (i * 7 + 3) % items.length }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item)
}

/** Text colour that reads on a hex colour: dark on light tones, white on the rest. */
export function inkOn(color: string) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1]
  if (!hex) return '#fff'
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? '#141414' : '#fff'
}

/** Background and text for something marked right or wrong. */
export const toneStyle = (color: string) => ({ backgroundColor: color, color: inkOn(color) })
