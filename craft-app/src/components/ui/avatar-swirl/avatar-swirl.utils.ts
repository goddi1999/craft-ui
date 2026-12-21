import { cubicBezier } from 'motion/react'
import type { CSSProperties } from 'react'

import {
  DEPTH_BLUR,
  FADE_IN,
  LANDED,
  LANDING,
  RING_PHOTO,
  RING_RADIUS,
  SPIN,
  ZOOM,
} from './avatar-swirl.constants'
import type { SwirlPose } from './avatar-swirl.types'

const zoomEase = cubicBezier(...ZOOM.ease)

/** How much bigger the whole group is than at rest, `t` seconds in. */
const groupScale = (t: number) =>
  1 + (ZOOM.from - 1) * (1 - zoomEase(Math.min(t / ZOOM.duration, 1)))

/** Degrees the ring has turned counter-clockwise, without the drift. */
const ringAngle = (t: number) =>
  SPIN.start + SPIN.speed * SPIN.decay * (1 - Math.exp(-t / SPIN.decay))

/** How much bigger than at rest photo `index` still is because it is in front of the ring. */
const extraSize = (t: number, index: number) =>
  LANDING.depth * Math.exp(-(t - LANDING.delay - LANDING.stagger * index) / LANDING.decay)

/** Seconds until the last of `count` photos has landed. */
export const landingTime = (count: number) =>
  LANDING.delay +
  LANDING.stagger * Math.max(count - 1, 0) +
  LANDING.decay * Math.log(LANDING.depth / LANDED)

/**
 * The pose of every photo `t` seconds in, with the ring turned `drifted` degrees further.
 * Sizes follow perspective: a photo twice as big is twice as far out from the middle.
 */
export function swirlPoses(t: number, count: number, drifted: number) {
  const group = groupScale(t)
  const turn = ringAngle(t) + drifted
  const ring = Array.from({ length: count }, (_, index): SwirlPose => {
    const extra = extraSize(t, index)
    const size = 1 + extra
    const angle = ((turn - (360 / count) * index) * Math.PI) / 180
    const reach = ((RING_RADIUS * size * group) / RING_PHOTO) * 100
    return {
      x: Math.cos(angle) * reach,
      y: -Math.sin(angle) * reach,
      scale: size * group,
      blur: (DEPTH_BLUR * extra) / size,
      opacity: Math.min(Math.max((FADE_IN.from - size) / (FADE_IN.from - FADE_IN.to), 0), 1),
    }
  })
  const center: SwirlPose = { x: 0, y: 0, scale: group, blur: 0, opacity: 1 }
  return { center, ring }
}

/** The inline style for a pose on a photo `width` px wide. */
export const poseStyle = (pose: SwirlPose, width: number): CSSProperties => ({
  transform: `translate(-50%, -50%) translate(${pose.x}%, ${pose.y}%) scale(${pose.scale})`,
  filter: pose.blur * width > 0.25 ? `blur(${pose.blur * width}px)` : 'none',
  opacity: pose.opacity,
  visibility: pose.opacity > 0 ? 'visible' : 'hidden',
})
