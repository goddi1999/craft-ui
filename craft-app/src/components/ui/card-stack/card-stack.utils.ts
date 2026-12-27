import { PRESET_LEANS } from './card-stack.constants'

/** A lean between -5 and 5 degrees that always comes out the same for the same id. */
export function leanOf(id: string | number, index: number) {
  if (typeof id === 'number') return (Math.abs(id * 9301 + 49297) % 1000) / 100 - 5
  if (!id) return PRESET_LEANS[index % PRESET_LEANS.length]
  let hash = 0
  for (let at = 0; at < id.length; at += 1) {
    hash = (hash << 5) - hash + id.charCodeAt(at)
    hash |= 0
  }
  return (Math.abs(hash) % 1000) / 100 - 5
}

/** A number as px, a string as it is. */
export const toLength = (value: number | string | undefined) =>
  typeof value === 'number' ? `${value}px` : value

/** The deck with `id` moved to the bottom (the front of the list). */
export function sendToBack<T extends { id: string | number }>(deck: readonly T[], id: T['id']) {
  const card = deck.find((item) => item.id === id)
  return card ? [card, ...deck.filter((item) => item.id !== id)] : [...deck]
}

/** The deck with its bottom card back on top: the opposite of `sendToBack`. */
export const bringToTop = <T>(deck: readonly T[]) => [...deck.slice(1), ...deck.slice(0, 1)]
