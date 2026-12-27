import { MathUtils } from 'three'

import type { HillEasing } from '../../hill-scene.types'
import { arrive, firstArrival, isSpring, loosen, type Spring } from './easing'

/*
 * All movement is written as a pose at a time, so that any frame can be worked out on its own.
 *
 *   0.00  the hills start, one layer after the other, 0.1 s apart: each shoots up, runs past its
 *         place and settles, tall while it rises and flat while it drops back
 *   0.45  the trees push through behind them, from left to right, and wobble on their feet
 *   0.35  the clouds sail in from both sides and slow down; they are the last to arrive
 *   2.60  everything stands; the idle takes over from here
 *
 * The kind of entrance says where things come from, the easing how they arrive.
 */
export const HILL_GAP = 0.1
export const TREE_AFTER = 0.5
export const CLOUD_START = 0.35
export const CLOUD_GAP = 0.09
export const CLOUD_TIME = 1.7

/** Heavy: one clear overshoot. */
const HILL: Spring = { swing: 0.95, damping: 0.56 }
/** Light and rubbery: two or three wobbles. */
const TREE: Spring = { swing: 0.52, damping: 0.36 }
/** What the curves without a spring take. */
const HILL_CURVE = 1.1
const TREE_CURVE = 0.85
/** Seconds until nothing of the movement can be seen any more. */
const HILL_TIME = { spring: 1.5, elastic: 2.6, curve: HILL_CURVE }
const TREE_TIME = { spring: 1.15, elastic: 2, curve: TREE_CURVE }

const timeOf = (times: typeof HILL_TIME, easing: HillEasing) =>
  isSpring(easing) ? times[easing] : times.curve
export const hillTime = (easing: HillEasing) => timeOf(HILL_TIME, easing)
export const treeTime = (easing: HillEasing) => timeOf(TREE_TIME, easing)

/** Height, and the width that keeps the volume the same. */
export const squash = (height: number) => ({ height, width: 1 / Math.sqrt(height) })

/** `risen` goes from 0, out of sight, to 1, in place. */
export function hillPose(time: number, easing: HillEasing) {
  const at = (moment: number) => arrive(moment, easing, HILL, HILL_CURVE)
  const speed = (at(time + 0.01) - at(time - 0.01)) / 0.02
  // a curve can turn on the spot, so its stretch has a limit
  return { risen: at(time), ...squash(1 + MathUtils.clamp(speed * 0.028, -0.1, 0.14)) }
}

/** A tree comes to a stop on the ground, and what is left of its speed goes into its height. */
export function treePose(time: number, easing: HillEasing) {
  const at = arrive(time, easing, TREE, TREE_CURVE)
  const moving = 1 + 0.12 * Math.sin(Math.PI * MathUtils.clamp(at, 0, 1))
  if (!isSpring(easing) || time < firstArrival(loosen(easing, TREE)))
    return { risen: Math.min(1, at), ...squash(moving) }
  return { risen: 1, ...squash(1 + (at - 1) * 0.85) }
}

/** 1 when it is still outside the picture, 0 in place. */
export const cloudPose = (time: number) => (1 - MathUtils.clamp(time / CLOUD_TIME, 0, 1)) ** 3
