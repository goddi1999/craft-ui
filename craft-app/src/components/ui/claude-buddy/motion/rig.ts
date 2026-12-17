import * as THREE from 'three'

import type { EyeShape } from '../model/eye'
import type { ClaudeExpression, ClaudeWalk } from '../claude-buddy.types'
import { moodOf, type BodyPose, type Motion } from './expressions'
import { walkOf } from './walks'

/** The body is soft: it overshoots a little. The eyes only ease. */
const SPRING = { stiffness: 150, damping: 17 } as const
const EYE_EASE = 14

/** Below these it stands still for the eye: units a second, and units away from the goal. */
const REST = { speed: 0.08, gap: 0.002 } as const

const BLINK = { every: 3.7, length: 0.17 } as const
const BREATH = { period: 2.9, depth: 0.012 } as const

/** Seconds from standing to walking, or from one walk to the next. */
const CHANGE = 0.35
/** All feet are near their place here, so a first step starts from standing. */
const SET_OFF = 0.28
type Numbers<T> = { [K in keyof T]: number }

const keysOf = <T extends object>(value: T) => Object.keys(value) as (keyof T)[]

/** Moves `from` towards `to`, and tells how far the two were apart at most. */
const ease = <T extends Numbers<T>>(from: T, to: T, delta: number) => {
  let gap = 0
  for (const key of keysOf(from)) {
    gap = Math.max(gap, Math.abs(to[key] - from[key]))
    from[key] = THREE.MathUtils.damp(from[key], to[key], EYE_EASE, delta) as T[keyof T]
  }
  return gap
}

/** 0 is open and 1 shut. */
const blinkAt = (seconds: number) => {
  const part = (seconds % BLINK.every) / BLINK.length
  return part < 1 ? Math.sin(part * Math.PI) : 0
}

/** Both lids meet a little under the middle. An eye that is shut already stays as it is. */
const shut = (eye: EyeShape, amount: number): EyeShape => {
  if (eye.lid <= eye.lower) return eye
  const meet = Math.min(eye.lid, Math.max(eye.lower, -0.35))
  return {
    ...eye,
    lid: THREE.MathUtils.lerp(eye.lid, meet, amount),
    lower: THREE.MathUtils.lerp(eye.lower, meet, amount),
    lidTilt: eye.lidTilt * (1 - amount),
  }
}

/** Moves between moods, and adds what a mood does over time. */
export function createRig(first: ClaudeExpression) {
  let mood = moodOf(first)
  let seconds = 0
  // figures side by side should not all blink at once
  let blinkClock = BLINK.length + Math.random() * (BLINK.every - BLINK.length)
  const current = structuredClone(mood.pose) as {
    body: BodyPose
    eyes: [EyeShape, EyeShape]
  }
  const speed = Object.fromEntries(keysOf(current.body).map((key) => [key, 0])) as BodyPose
  // what is drawn: the mood's body, the walk, or something in between
  let shown = { ...current.body }
  let walk: ClaudeWalk = 'none'
  let pace = 1
  let phase = SET_OFF
  /** How far each walk has taken over, 0 to 1. Together never more than 1. */
  const shares = new Map<Exclude<ClaudeWalk, 'none'>, number>()
  /** The share of all walks together. */
  let walking = 0

  const advanceWalk = (delta: number) => {
    if (walk !== 'none' && !shares.has(walk)) {
      if (shares.size === 0) phase = SET_OFF
      shares.set(walk, 0)
    }
    for (const [name, share] of shares) {
      const next = THREE.MathUtils.clamp(share + (name === walk ? delta : -delta) / CHANGE, 0, 1)
      if (next === 0 && name !== walk) shares.delete(name)
      else shares.set(name, next)
    }
    const parts = [...shares].map(([name, share]) => ({
      ...walkOf(name),
      share: THREE.MathUtils.smoothstep(share, 0, 1),
    }))
    walking = Math.min(
      parts.reduce((sum, { share }) => sum + share, 0),
      1,
    )
    if (walking === 0) return { ...current.body }

    const total = parts.reduce((sum, { share }) => sum + share, 0)
    // all walks share one phase, so that changing between them never crosses the legs
    phase +=
      parts.reduce((sum, { share, period }) => sum + share / total / period, 0) * pace * delta
    phase %= 1
    const poses = parts.map(({ pose, share }) => ({
      body: pose(phase),
      share: (share / total) * walking,
    }))
    return Object.fromEntries(
      keysOf(current.body).map((key) => {
        const own = current.body[key] * (1 - walking)
        return [key, poses.reduce((sum, { body, share }) => sum + body[key] * share, own)]
      }),
    ) as BodyPose
  }

  return {
    setExpression: (next: ClaudeExpression) => {
      mood = moodOf(next)
      // a new mood starts its movement from the beginning, eyes open
      seconds = 0
      blinkClock = BLINK.length + Math.random() * (BLINK.every / 2)
    },
    setWalk: (next: ClaudeWalk, speed = 1) => {
      walk = next
      pace = speed
    },
    /** Takes the mood's pose at once, without its movement. */
    settle: () => {
      Object.assign(current, structuredClone(mood.pose))
      for (const key of keysOf(speed)) speed[key] = 0
      shares.clear()
      walking = 0
      shown = { ...current.body }
    },
    /**
     * Goes on by `delta` seconds, and tells whether anything could be seen moving. `movement` takes
     * the place of what the mood does over time.
     */
    step: (delta: number, movement?: ReturnType<Motion>) => {
      seconds += delta
      blinkClock += delta
      const { body: extra = {}, look = [0, 0] } = movement ?? mood.motion(seconds)
      let gap = 0

      for (const key of keysOf(current.body)) {
        const target = mood.pose.body[key] + (extra[key] ?? 0)
        const pull = (target - current.body[key]) * SPRING.stiffness - speed[key] * SPRING.damping
        speed[key] += pull * delta
        current.body[key] += speed[key] * delta
      }
      current.eyes.forEach((eye, i) => {
        const target = mood.pose.eyes[i]
        const to = { ...target, x: target.x + look[0], y: target.y + look[1] }
        gap = Math.max(gap, ease(eye, to, delta))
      })

      shown = advanceWalk(delta)

      const moving = Object.values(speed).some((value) => Math.abs(value) > REST.speed)
      return walking > 0 || moving || gap > REST.gap || blinkAt(blinkClock) > 0
    },
    /** The pose to draw now; `alive` adds the breathing and the blinking. */
    pose: (alive: boolean) => {
      const blink = alive ? blinkAt(blinkClock) : 0
      const breath = alive
        ? Math.sin((seconds / BREATH.period) * Math.PI * 2) * BREATH.depth * (1 - walking)
        : 0
      return {
        body: { ...shown, squash: shown.squash + breath },
        eyes: current.eyes.map((eye) => shut(eye, blink)) as [EyeShape, EyeShape],
      }
    },
  }
}

export type RigPose = ReturnType<ReturnType<typeof createRig>['pose']>
