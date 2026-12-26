import * as THREE from 'three'

/*
 * A clip is written as a pose at a time and sampled into keyframes, so that any frame can be
 * worked out on its own. These are the pieces every clip is put together from.
 */

/** Keyframes a second. */
const RATE = 60

export const times = (duration: number, rate = RATE) =>
  Array.from({ length: Math.round(duration * rate) + 1 }, (_, frame) => frame / rate)

/** 0 before `start`, 1 after `start + length`. */
export const span = (time: number, start: number, length: number) =>
  THREE.MathUtils.clamp((time - start) / length, 0, 1)

/** Fast first, then slowing: something that lands or arrives. */
export const easeOut = (share: number) => 1 - (1 - share) ** 3
/** Slow first, then faster: something that falls or is let go. */
export const easeIn = (share: number) => share ** 3
/** From rest to rest: something that moves itself. */
export const easeInOut = (share: number) =>
  share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2
/** From rest to rest with an even middle: a long turn that has to stay readable all the way. */
export const smooth = (share: number) => share * share * (3 - 2 * share)

/** Runs past the end and comes back: the settle of something with a little weight. */
export const overshoot = (share: number, amount: number) =>
  1 + (amount + 1) * (share - 1) ** 3 + amount * (share - 1) ** 2

/** A wobble that dies away: 1 swing wide at `since` 0, `swings` a second, gone after about 3 / `decay`. */
export const ring = (since: number, swings: number, decay: number) =>
  since <= 0 ? 0 : Math.sin(since * swings * Math.PI * 2) * Math.exp(-since * decay)

export const numbers = (
  name: string,
  duration: number,
  pose: (time: number) => number,
  rate = RATE,
) => new THREE.NumberKeyframeTrack(name, times(duration, rate), times(duration, rate).map(pose))

export const vectors = (
  name: string,
  duration: number,
  pose: (time: number) => THREE.Vector3,
  rate = RATE,
) =>
  new THREE.VectorKeyframeTrack(
    name,
    times(duration, rate),
    times(duration, rate).flatMap((time) => pose(time).toArray()),
  )

export const turns = (
  name: string,
  duration: number,
  pose: (time: number) => THREE.Quaternion,
  rate = RATE,
) =>
  new THREE.QuaternionKeyframeTrack(
    name,
    times(duration, rate),
    times(duration, rate).flatMap((time) => pose(time).toArray()),
  )
