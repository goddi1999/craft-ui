import type { HillEasing } from '../../hill-scene.types'

export type Spring = { swing: number; damping: number }

/** From 0 to 1 and past it. `swing` is the seconds of one wobble, `damping` how soon they end. */
export function spring(time: number, { swing, damping }: Spring) {
  if (time <= 0) return 0
  // long still, and a finished scene is at the time Infinity, which has no cosine
  if (time > 9) return 1
  const pace = (Math.PI * 2) / swing
  const slowed = pace * Math.sqrt(1 - damping * damping)
  const fade = Math.exp(-damping * pace * time)
  return (
    1 - fade * (Math.cos(slowed * time) + ((damping * pace) / slowed) * Math.sin(slowed * time))
  )
}

/** When such a spring first reaches its goal. */
export const firstArrival = ({ swing, damping }: Spring) =>
  (Math.PI - Math.acos(damping)) / (((Math.PI * 2) / swing) * Math.sqrt(1 - damping * damping))

/** Slow, fast, slow: for what moves itself from rest to rest. `peak` is where it is fastest. */
export const easeInOut = (u: number, peak = 0.5) =>
  u < peak ? peak * (u / peak) ** 3 : 1 - (1 - peak) * ((1 - u) / (1 - peak)) ** 3

/** A ball that is let go: it falls faster and faster and keeps half of its speed at each contact. */
function drop(u: number) {
  const falls = [0.5, 0.25, 0.125, 0.0625]
  // the first fall is half a hop, and every hop takes half as long as the one before
  let start = 0.5
  if (u < start) return (u / start) ** 2
  for (const long of falls.slice(1).map((fall) => fall * 1.1428)) {
    if (u < start + long) {
      const at = (u - start) / long
      return 1 - long * long * 4 * at * (1 - at)
    }
    start += long
  }
  return 1
}

const CURVES: Record<Exclude<HillEasing, 'spring' | 'elastic'>, (u: number) => number> = {
  bounce: drop,
  smooth: (u) => easeInOut(u, 0.38),
  snap: (u) => 1 - (1 - u) ** 5,
}

export const isSpring = (easing: HillEasing): easing is 'spring' | 'elastic' =>
  easing === 'spring' || easing === 'elastic'

/** `elastic` is the thing's own spring with far less to hold it back. */
export const loosen = (easing: HillEasing, own: Spring): Spring =>
  easing === 'elastic' ? { swing: own.swing * 0.9, damping: own.damping * 0.68 } : own

/** The way from 0 to 1 in `seconds`; springs take the time they need. */
export function arrive(time: number, easing: HillEasing, own: Spring, seconds: number) {
  if (isSpring(easing)) return spring(time, loosen(easing, own))
  return CURVES[easing](Math.min(1, Math.max(0, time / seconds)))
}
