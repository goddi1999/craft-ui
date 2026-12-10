import { RING } from './petal-color-picker.constants'
import type { PetalColor, PetalRing, PlacedPetal } from './petal-color-picker.types'

type Colors = Record<'outer' | 'inner', PetalColor[]> & { center: PetalColor }

/**
 * Lays the petals out for a disc of `disc` pixels. Returned in paint order (outer ring first, so
 * the pastels and the centre sit on top of it); `order` holds the keyboard order.
 */
export function placePetals({ outer, inner, center }: Colors, disc: number): PlacedPetal[] {
  const placeRing = (colors: PetalColor[], ring: PetalRing, start: number): PlacedPetal[] =>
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

  return [
    ...placeRing(outer, 'outer', 1 + inner.length),
    ...placeRing(inner, 'inner', 1),
    ...placeRing([center], 'center', 0),
  ]
}
