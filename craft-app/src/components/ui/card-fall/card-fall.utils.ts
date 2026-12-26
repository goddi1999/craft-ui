import {
  BOW,
  EDGE_STATIONS,
  FLIGHT_MS,
  FLIGHT_STEP_MS,
  MAX_FLIGHT_MS,
  MIDDLE_STATIONS,
  MIN_CARDS,
  PAIR_SLOTS,
  REPEAT_GAP,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  WIDE_FROM,
} from './card-fall.constants'
import type { Box, CardFallImage, Flight, Pose, Side, Station } from './card-fall.types'

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
export const smoothstep = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}
/** How far `value` is through a range, 0 to 1. */
export const within = (value: number, [from, to]: readonly [number, number]) =>
  clamp((value - from) / (to - from))

/** Repeats a short list, so that there is a card for every place. */
export const fillCards = (images: readonly CardFallImage[]) =>
  images.length === 0
    ? []
    : Array.from(
        { length: Math.max(MIN_CARDS, images.length) },
        (_, index) =>
          images[
            index < images.length
              ? index
              : (index + REPEAT_GAP * (images.length - 1)) % images.length
          ],
      )

/** The grid place under the word: the middle of the first row, if it has one. */
export const wordSlot = (columns: number) => (columns === 3 ? 1 : 0)

export function pairSlot(pair: number, side: Side, columns: number) {
  if (columns === 3) return PAIR_SLOTS[pair][side === -1 ? 0 : 1]
  return 1 + pair * 2 + (side === -1 ? 1 : 0)
}

/** Catmull-Rom through the stations, so that a card never turns a corner. */
function stationAt(stations: readonly Station[], depth: number): Station {
  const last = stations.length - 1
  const index = clamp(Math.floor(depth), 0, last - 1)
  const t = clamp(depth - index)
  const at = (offset: number) => stations[clamp(index + offset, 0, last)]
  const [a, b, c, d] = [at(-1), at(0), at(1), at(2)]
  const curve = (axis: 0 | 1 | 2) =>
    b[axis] +
    0.5 *
      t *
      (c[axis] -
        a[axis] +
        t *
          (2 * a[axis] -
            5 * b[axis] +
            4 * c[axis] -
            d[axis] +
            t * (3 * (b[axis] - c[axis]) + d[axis] - a[axis])))
  return [curve(0), curve(1), curve(2)]
}

/** Where a card is in its column at this depth. `stage` has its top left corner in x and y. */
export function columnPose(depth: number, side: Side, stage: Box, cardWidth: number) {
  const wide = stage.width >= WIDE_FROM
  const [x, y, width] = stationAt(wide ? EDGE_STATIONS : MIDDLE_STATIONS, depth)
  const zoom = wide
    ? Math.min(1, stage.width / STAGE_WIDTH, stage.height / STAGE_HEIGHT)
    : Math.min(1, stage.width / 375)
  const fromMiddle = wide ? stage.width / 2 - x * zoom : x * zoom
  return {
    x: stage.x + stage.width / 2 + side * fromMiddle,
    y: stage.y + y * stage.height,
    scale: Math.max(0.01, (width * zoom) / cardWidth),
  }
}

/** Far cards are shrunk a lot; this blur, scaled down with them, keeps them from flickering. */
export const farBlur = (scale: number) => (scale < 0.33 ? Math.round(0.68 / scale) / 2 : 0)

export const flightMs = (pair: number) => Math.min(MAX_FLIGHT_MS, FLIGHT_MS + FLIGHT_STEP_MS * pair)

export const pairLean = (pair: number, side: Side) => -side * (9 + 3 * (pair % 3))

/** A card that lands on the side it came from swings towards the middle on its way. */
export function bowOf(side: Side, targetX: number, width: number) {
  const offset = targetX - width / 2
  return Math.abs(offset) > width * 0.1 && Math.sign(offset) === side ? -side * width * BOW : 0
}

/** The way of a card, `progress` 0 to 1: a small hop, then it falls faster and faster. */
export function flightPose({ from, to, bow, lean }: Flight, progress: number): Pose {
  const t = clamp(progress)
  const fall = t * (0.04 + t * (1.17 - 0.21 * t))
  const hop = 27 * (1 - t) * (1 - Math.exp(-t / 0.04))
  return {
    x: mix(from.x, to.x, smoothstep(t)) + bow * 16 * (t * (1 - t)) ** 2,
    y: mix(from.y, to.y, fall) - hop,
    scale: from.scale ** (1 - smoothstep(t / 0.95)),
    rotate: lean * Math.sin(Math.PI * t ** 0.8),
  }
}

/** The bounce after touchdown, `ms` since then. */
export function landingBounce(ms: number, side: number) {
  const energy = Math.exp(-ms / 140)
  return {
    y: -16.2 * Math.abs(Math.sin((Math.PI * ms) / 350)) * energy,
    rotate: side * 1.66 * Math.sin((Math.PI * ms) / 250) * energy,
  }
}

export function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (node === document.body || node === document.documentElement) return null
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}
