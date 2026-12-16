import * as THREE from 'three'

import type { EyeShape } from '../model/face'
import type { BuddyExpression } from '../mushroom-buddy.types'
import { moodOf, type BodyPose, type BuddyPose, type Motion } from './expressions'

/** The body is a soft toy: it overshoots a little. The face only eases. */
const SPRING = { stiffness: 150, damping: 17 } as const
const HAT_SPRING = { stiffness: 190, damping: 9 } as const
const FACE_EASE = 14

/** Below these it stands still for the eye: units a second, and units away from the goal. */
const REST = { speed: 0.08, gap: 0.002 } as const

const BLINK = { every: 3.7, length: 0.17 } as const
const BREATH = { period: 2.9, depth: 0.012 } as const

type Numbers<T> = { [K in keyof T]: number }

const keysOf = <T extends object>(value: T) => Object.keys(value) as (keyof T)[]

/** Moves `from` towards `to`, and tells how far the two were apart at most. */
const ease = <T extends Numbers<T>>(from: T, to: T, delta: number) => {
  let gap = 0
  for (const key of keysOf(from)) {
    gap = Math.max(gap, Math.abs(to[key] - from[key]))
    from[key] = THREE.MathUtils.damp(from[key], to[key], FACE_EASE, delta) as T[keyof T]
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
export function createRig(first: BuddyExpression) {
  let mood = moodOf(first)
  let seconds = 0
  // buddies side by side should not all blink at once
  let blinkClock = BLINK.length + Math.random() * (BLINK.every - BLINK.length)
  const current = structuredClone(mood.pose) as {
    body: BodyPose
    eyes: [EyeShape, EyeShape]
    mouth: BuddyPose['mouth']
  }
  const speed = Object.fromEntries(keysOf(current.body).map((key) => [key, 0])) as BodyPose
  // the hat is loose: it trails behind the head and swings back
  const hat = { pitch: 0, roll: 0, pitchSpeed: 0, rollSpeed: 0 }

  return {
    setExpression: (next: BuddyExpression) => {
      mood = moodOf(next)
      // a new mood starts its movement from the beginning, eyes open
      seconds = 0
      blinkClock = BLINK.length + Math.random() * (BLINK.every / 2)
    },
    /** Takes the mood's pose at once, without its movement. */
    settle: () => {
      Object.assign(current, structuredClone(mood.pose))
      for (const key of keysOf(speed)) speed[key] = 0
      Object.assign(hat, { pitch: 0, roll: 0, pitchSpeed: 0, rollSpeed: 0 })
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
      gap = Math.max(gap, ease(current.mouth, mood.pose.mouth, delta))

      const trail = {
        pitch: speed.headPitch * -0.06 + speed.lift * 2,
        roll: (speed.headRoll + speed.roll) * -0.06,
      }
      hat.pitchSpeed +=
        ((trail.pitch - hat.pitch) * HAT_SPRING.stiffness - hat.pitchSpeed * HAT_SPRING.damping) *
        delta
      hat.rollSpeed +=
        ((trail.roll - hat.roll) * HAT_SPRING.stiffness - hat.rollSpeed * HAT_SPRING.damping) *
        delta
      hat.pitch += hat.pitchSpeed * delta
      hat.roll += hat.rollSpeed * delta

      const speeds = [...Object.values(speed), hat.pitchSpeed, hat.rollSpeed]
      const moving = speeds.some((value) => Math.abs(value) > REST.speed)
      return moving || gap > REST.gap || blinkAt(blinkClock) > 0
    },
    /** The pose to draw now; `alive` adds the breathing and the blinking. */
    pose: (alive: boolean) => {
      const blink = alive ? blinkAt(blinkClock) : 0
      const breath = alive ? Math.sin((seconds / BREATH.period) * Math.PI * 2) * BREATH.depth : 0
      return {
        body: { ...current.body, squash: current.body.squash + breath },
        eyes: current.eyes.map((eye) => shut(eye, blink)) as [EyeShape, EyeShape],
        mouth: current.mouth,
        hat,
      }
    },
  }
}

export type RigPose = ReturnType<ReturnType<typeof createRig>['pose']>
