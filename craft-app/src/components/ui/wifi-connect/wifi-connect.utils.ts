import type { Point } from './wifi-connect.types'

const RADIANS = Math.PI / 180

/** How far `now` is between two times, from 0 to 1. */
export function span(now: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (now - from) / (to - from)))
}

export function mix(from: number, to: number, share: number) {
  return from + (to - from) * share
}

export function easeOut(share: number) {
  return 1 - (1 - share) ** 3
}

export function easeInOut(share: number) {
  return share < 0.5 ? 2 * share * share : 1 - (-2 * share + 2) ** 2 / 2
}

/** A point on a circle around 0,0. Degrees run clockwise from the right, as y points down. */
export function onCircle(radius: number, degrees: number): Point {
  return {
    x: radius * Math.cos(degrees * RADIANS),
    y: radius * Math.sin(degrees * RADIANS),
  }
}

export function arcLength(radius: number, degrees: number) {
  return radius * degrees * RADIANS
}

export function cubicAt(from: Point, leave: Point, arrive: Point, to: Point, share: number): Point {
  const rest = 1 - share
  const a = rest ** 3
  const b = 3 * rest * rest * share
  const c = 3 * rest * share * share
  const d = share ** 3

  return {
    x: a * from.x + b * leave.x + c * arrive.x + d * to.x,
    y: a * from.y + b * leave.y + c * arrive.y + d * to.y,
  }
}

/** Two decimals are enough for an attribute and keep the strings short. */
export function round(value: number) {
  return Math.round(value * 100) / 100
}

/** One band of the Wi-Fi fan: an arc around the apex, `spread` degrees to each side of straight up. */
export function toFanArc(apex: number, radius: number, spread: number) {
  const reach = onCircle(radius, 90 - spread)
  const left = `${round(-reach.x)} ${round(apex - reach.y)}`
  const right = `${round(reach.x)} ${round(apex - reach.y)}`

  return `M ${left} A ${radius} ${radius} 0 0 1 ${right}`
}

/** The small filled piece at the bottom of the fan. */
export function toFanWedge(apex: number, radius: number, spread: number) {
  return `${toFanArc(apex, radius, spread)} L 0 ${apex} Z`
}
