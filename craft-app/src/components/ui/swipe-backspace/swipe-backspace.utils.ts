/** How many words the text has. */
export const countWords = (text: string) => text.match(/\S+/g)?.length ?? 0

/** The text without its last `count` words, and what was taken off with the space before it. */
export function splitWords(text: string, count: number) {
  if (count <= 0) return { kept: text, struck: '' }
  const words = [...text.matchAll(/\S+/g)]
  const last = words[words.length - count - 1]
  const cut = last ? last.index + last[0].length : 0
  return { kept: text.slice(0, cut), struck: text.slice(cut) }
}

/** The text without its last character, also when that is an emoji. */
export const dropLast = (text: string) => Array.from(text).slice(0, -1).join('')
