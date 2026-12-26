import type { Point, Rect } from './swarm-build.types'

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

export const between = (min: number, max: number) => min + Math.random() * (max - min)

export const easeOut = (t: number) => 1 - (1 - t) ** 3

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/** The shortest way from one angle to another, in degrees. */
export const turnTo = (from: number, to: number) => ((((to - from + 540) % 360) + 360) % 360) - 180

export const sizeLabel = ({ w, h }: Rect) => `${Math.round(w)} × ${Math.round(h)}`

/** The empty space between two boxes that sit side by side or above each other. */
export function gapBetween(a: Rect, b: Rect): { from: Point; to: Point; size: number } | null {
  const sharedY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
  const sharedX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)

  if (sharedY > 0) {
    const y = Math.max(a.y, b.y) + sharedY / 2
    const [left, right] = a.x < b.x ? [a, b] : [b, a]
    const size = right.x - left.x - left.w
    return size > 0 ? { from: { x: left.x + left.w, y }, to: { x: right.x, y }, size } : null
  }
  if (sharedX > 0) {
    const x = Math.max(a.x, b.x) + sharedX / 2
    const [top, bottom] = a.y < b.y ? [a, b] : [b, a]
    const size = bottom.y - top.y - top.h
    return size > 0 ? { from: { x, y: top.y + top.h }, to: { x, y: bottom.y }, size } : null
  }
  return null
}
