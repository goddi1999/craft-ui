import type { MacBookCamera } from './macbook-pro.types'

// `+ 0` turns a rounded -0 into 0
const round = (value: number, digits: number) => Number(value.toFixed(digits)) + 0
const point = (values: readonly number[]) => values.map((value) => round(value, 1)).join(', ')

/** The camera in one line, to read while it moves. */
export function cameraLine({ position, target, zoom }: MacBookCamera) {
  return `camera ${point(position)} · target ${point(target)} · zoom ${zoom.toFixed(2)}`
}

/** The camera as an object literal, to paste into code. */
export function cameraCode({ position, target, turn, lift, zoom, lid }: MacBookCamera) {
  return `{
  position: [${point(position)}],
  target: [${point(target)}],
  turn: ${round(turn, 1)},
  lift: ${round(lift, 1)},
  zoom: ${round(zoom, 2)},
  lid: ${round(lid, 1)},
}`
}
