import { easeInOut } from './easing'

/*
 * A cloud falls out of the sky and gets up again.
 *
 *   0.00  it swells up a little, as if it took a breath: the wind-up
 *   0.32  it lets go and falls like a stone, longer the faster it gets
 *   ~0.85 contact at full speed: it squashes flat, springs back and settles, a bit heavier than
 *         before
 *   later it stretches, lifts off and floats home, slow at both ends
 */
export const CLOUD_WIND_UP = 0.32
/** Scene units per second, per second. */
const GRAVITY = 1500
const SETTLE = 0.95
export const CLOUD_RISE_TIME = 1.6
/** Height of a cloud that lies on a hill. */
const HEAVY = 0.86
const FLAT = 0.42

export type CloudFallPose = {
  /** 0 in the sky, 1 on the ground. */
  down: number
  /** 1 is its own height. */
  height: number
}

const fallTime = (distance: number) => Math.sqrt((2 * Math.max(1, distance)) / GRAVITY)
/** When a cloud that falls `distance` units reaches the ground. */
export const impactTime = (distance: number) => CLOUD_WIND_UP + fallTime(distance)
export const cloudFallTime = (distance: number) => impactTime(distance) + SETTLE

/** `from` is where it starts, 0 for the sky. */
export function cloudFall(time: number, distance: number, from = 0): CloudFallPose {
  if (time <= 0) return { down: from, height: 1 }
  const left = 1 - from
  if (time < CLOUD_WIND_UP) {
    const breath = Math.sin((time / CLOUD_WIND_UP) * Math.PI)
    return { down: from - 0.05 * left * breath, height: 1 + 0.06 * breath }
  }
  const falling = fallTime(distance * left)
  const since = time - CLOUD_WIND_UP
  if (since < falling) {
    const share = since / falling
    return { down: from + left * share * share, height: 1 + 0.16 * share }
  }
  const settled = since - falling
  // from stretched to flat in three frames, then a loose spring
  const hit = Math.min(1, settled / 0.05)
  const swing = Math.exp(-settled * 5.5) * Math.cos(Math.max(0, settled - 0.05) * 17)
  return { down: 1, height: (1 - hit) * 1.16 + hit * (HEAVY - FLAT * swing) }
}

export function cloudRise(time: number, from = 1): CloudFallPose {
  const share = Math.min(1, Math.max(0, time / CLOUD_RISE_TIME))
  const up = easeInOut(share, 0.42)
  const stretch = 0.12 * Math.sin(Math.PI * share)
  return {
    down: from * (1 - up),
    height: 1 - (1 - HEAVY) * from * (1 - Math.min(1, share * 3)) + stretch,
  }
}
