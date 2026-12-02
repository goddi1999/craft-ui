/** Splits a title into at most two centred lines for the label under a node. */
export function labelLines(title: string, max = 22) {
  if (title.length <= max) return [title]
  const words = title.split(' ')
  let first = ''
  let index = 0
  while (index < words.length && `${first} ${words[index]}`.trim().length <= max) {
    first = `${first} ${words[index]}`.trim()
    index++
  }
  if (!first) return [title]
  return [first, words.slice(index).join(' ')]
}
