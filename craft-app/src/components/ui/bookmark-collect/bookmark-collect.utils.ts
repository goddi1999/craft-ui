import { cubicBezier } from 'motion/react'

export const easeOut = cubicBezier(0.23, 1, 0.32, 1)
export const easeInOut = cubicBezier(0.77, 0, 0.175, 1)
/** Goes a little past its target and comes back. */
export const easeOutBack = cubicBezier(0.34, 1.5, 0.64, 1)
/** Pulls back a little, then accelerates into the target without slowing down. */
export const easeInBack = (t: number) => t * t * (2.1 * t - 1.1)

export const mix = (from: number, to: number, progress: number) => from + (to - from) * progress

/** How far `time` is through a step, from 0 to 1. */
export const progressOf = (time: number, start: number, duration: number) =>
  Math.min(1, Math.max(0, (time - start) / duration))

/** Start times for `count` items whose gaps shrink evenly from the first to the last. */
export function accelerate(
  start: number,
  count: number,
  [first, last]: readonly [number, number],
): number[] {
  const times = [start]
  for (let i = 1; i < count; i++) {
    times.push(times[i - 1] + mix(first, last, (i - 1) / Math.max(1, count - 2)))
  }
  return times
}

type Pose = { x: number; y: number; scaleX: number; scaleY: number; rotate?: number }

/** An element centred on x/y. */
export const toTransform = ({ x, y, scaleX, scaleY, rotate = 0 }: Pose) =>
  `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%) rotate(${rotate.toFixed(2)}deg) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`
