import {
  BACK_TRAVEL,
  BUTTON,
  EXIT_TRAVEL,
  INSET,
  LABEL_SCALE,
  PILL_TRAVEL,
} from './glide-header.constants'

/** 1 for the item on the right, -1 for the one on the left. */
export type Side = 1 | -1

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const fixed = (value: number) => value.toFixed(4)

/** How open an item's page is: 0 while its icon waits at the edge, 1 once it is the title. */
export const openness = (position: number, side: Side) => clamp01(position * side)

const EDGE = {
  [1]: `(100cqw - ${BUTTON + INSET}px)`,
  [-1]: `${INSET}px`,
} as const

/*
 * Every part is placed from the left edge of the header with `cqw` for the header's width and
 * `%` for the part's own, so nothing has to be measured.
 */

/** From its edge to the centre as its page opens, and out of sight as the other one does. */
export const itemTransform = (position: number, side: Side) => {
  const open = openness(position, side)
  const away = clamp01(-position * side) * EXIT_TRAVEL * side
  return `translateX(calc(${fixed(open)} * (50cqw - 50%) + ${fixed(1 - open)} * ${EDGE[side]} + ${fixed(away)}cqw))`
}

/** The back button comes in from the centre and stops at the edge across from the item. */
export const backTransform = (position: number, side: Side) => {
  const left = (1 - openness(position, side)) * BACK_TRAVEL * side
  return `translateX(calc(${EDGE[side === 1 ? -1 : 1]} + ${fixed(left)}cqw))`
}

export const pillTransform = (position: number) =>
  `translateX(calc(50cqw - 50% - ${fixed(position * PILL_TRAVEL)}cqw))`

export const labelTransform = (position: number, side: Side) =>
  `scale(${fixed(LABEL_SCALE + (1 - LABEL_SCALE) * openness(position, side))})`
