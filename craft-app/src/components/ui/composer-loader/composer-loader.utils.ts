import type { ComposerLoaderBox } from './composer-loader.types'

const hexTriplet = (hex: string) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]

/**
 * A pure average of two `#rrggbb` colours, used as the gradient centre so
 * the band never washes out to white.
 */
export function mixHex(a: string, b: string) {
  const left = hexTriplet(a)
  const right = hexTriplet(b)
  return `rgb(${left.map((value, index) => Math.round((value + right[index]) / 2)).join(',')})`
}

/**
 * Rounded-rect perimeter: straight runs plus the four corner arcs. For a
 * full pill (r = h/2) this reduces to 2(w − h) + πh.
 */
export function roundedRectPerimeter({ w, h }: ComposerLoaderBox, radius: number) {
  const corner = Math.min(radius, w / 2, h / 2)
  return Math.max(1, 2 * (w + h) - 8 * corner + 2 * Math.PI * corner)
}

/** A stable filter id suffix for a blur radius (no dots in ids). */
export const blurKey = (radius: number) => `b${String(radius).replace('.', '_')}`
