import { RING } from './petal-color-picker.constants'
import type { PetalColor, PetalRing, PlacedPetal } from './petal-color-picker.types'

const placeRing = (colors: PetalColor[], ring: PetalRing, disc: number, start: number): PlacedPetal[] =>
  colors.map((color, index) => {
    // clockwise from 12 o'clock
    const angle = -Math.PI / 2 + (index / colors.length) * Math.PI * 2
    const radius = RING[ring].radius * disc
    return {
      ...color,
      ring,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      size: RING[ring].size * disc,
      order: start + index,
    }
  })

/**
 * Lays the petals out for a disc of `disc` pixels. Returned in paint order (outer ring first, so
 * the pastels and the centre sit on top of it); `order` holds the keyboard order.
 */
export function placePetals(outer: PetalColor[], inner: PetalColor[], center: PetalColor, disc: number) {
  const middle = placeRing([center], 'center', disc, 0)
  const pastels = placeRing(inner, 'inner', disc, 1)
  const hues = placeRing(outer, 'outer', disc, 1 + inner.length)
  return [...hues, ...pastels, ...middle]
}
