const PAIR = /(-?[\d.]+)[ ,]+(-?[\d.]+)/g
/** The last pair of every command: the points a pen tool would show. */
const ANCHOR = /[MLC][^MLCZ]*?(-?[\d.]+)[ ,]+(-?[\d.]+)\s*(?=[MLCZ]|$)/g

export function toAnchors(path: string) {
  return Array.from(path.matchAll(ANCHOR), ([, x, y]) => ({ x: Number(x), y: Number(y) }))
}

/** Moves every point of a path. Good for perspective, which no SVG transform can do. */
export const mapPath = (path: string, move: (x: number, y: number) => readonly [number, number]) =>
  path.replace(PAIR, (_, x, y) => {
    const [left, top] = move(Number(x), Number(y))
    return `${left.toFixed(2)} ${top.toFixed(2)}`
  })

/** Letters that end on the baseline are cut there while they rise, all others a little lower. */
export const standsOnLine = (letter: string) => /^[A-Za-z0-9.!?]$/.test(letter) && !/[gjpqyQ]/.test(letter)
