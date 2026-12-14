import { HIDE_MARGIN, SCALE_MAX, SCALE_STEP } from './wheel-carousel.constants'

/** An index brought back into 0..count-1. */
export function wrapIndex(index: number, count: number) {
  return ((Math.round(index) % count) + count) % count
}

/** The shortest signed way round a wheel of `count` items, from -count/2 to count/2. */
export function shortestDistance(diff: number, count: number) {
  let n = ((diff % count) + count) % count
  if (n > count / 2) n -= count
  return n
}

type ArcOptions = { radius: number; spacing: number; visibleItems: number }

/**
 * Where a label sits on the arc, `dist` items away from the middle: turned by
 * dist·spacing degrees, pushed left along the circle, shrunk and faded with a cosine.
 */
export function arcTransform(dist: number, { radius, spacing, visibleItems }: ArcOptions) {
  const absDist = Math.abs(dist)
  if (absDist > visibleItems + HIDE_MARGIN) return null

  const angleDeg = dist * spacing
  const angleRad = (angleDeg * Math.PI) / 180
  const x = -radius * (1 - Math.cos(angleRad))
  const y = radius * Math.sin(angleRad)
  const opacity = Math.cos((Math.min(absDist / visibleItems, 1) * Math.PI) / 2)
  const scale = 1 - Math.min(absDist * SCALE_STEP, SCALE_MAX)

  return {
    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) translateY(-50%) rotate(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
    opacity: Math.max(0, opacity).toFixed(3),
  }
}

/** A mask that fades out both ways along both axes. */
export function edgeMask(size: number) {
  const stops = `transparent 0%, black ${size}%, black ${100 - size}%, transparent 100%`
  return `linear-gradient(to bottom, ${stops}), linear-gradient(to right, ${stops})`
}
