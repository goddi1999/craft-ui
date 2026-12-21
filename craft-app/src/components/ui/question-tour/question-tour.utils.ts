import type { Criterion } from './question-tour.types'

/** Lower case, one kind of space and dash: enough for the demo, no typo tolerance. */
export const plain = (text: string) =>
  text
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[\s\u00a0-]+/g, ' ')
    .trim()

/** The sentence with the keyword glued by no-break spaces, and the keyword's word index in it. */
export function withKeyword(sentence: string, keyword: string) {
  const glued = keyword.replace(/ /g, '\u00a0')
  const text = sentence.replace(keyword, glued)
  const index = text.split(/[^\S\u00a0]+/).findIndex((word) => word.includes(glued))
  return { text, index: index < 0 ? null : index }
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
