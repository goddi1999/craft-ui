import { CARD, DEPTH, SPOTS, VANISH } from './bookmark-collect.constants'

/** Card `index` seen from `depth` cards behind the newest: pulled toward the vanishing point. */
export function cardTransform(index: number, depth: number) {
  const scale = 1 / (1 + DEPTH * depth)
  const [x, y] = SPOTS[index]
  const cx = VANISH[0] + (x - VANISH[0]) * scale
  const cy = VANISH[1] + (y - VANISH[1]) * scale
  return `translate(${(cx - CARD / 2).toFixed(1)}px, ${(cy - CARD / 2).toFixed(1)}px) scale(${scale.toFixed(3)})`
}

/** A card shrunk onto a point, as it disappears into the bookmark. */
export const intoPoint = (x: number, y: number) =>
  `translate(${x - CARD / 2}px, ${y - CARD / 2}px) scale(0.1)`

export const iconAt = ([x, y]: readonly [number, number], scale = 1) =>
  `translate(${x}px, ${y}px) scale(${scale})`

/** Smoothstep, close enough to the icon's ease-in-out to aim the streaks at it. */
export const smooth = (t: number) => t * t * (3 - 2 * t)

export const cardBackground = ([from, to]: readonly [string, string]) =>
  `radial-gradient(circle at 70% 28%, rgb(255 255 255 / 0.55) 0 14%, transparent 15%), linear-gradient(150deg, ${from}, ${to})`

export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))
