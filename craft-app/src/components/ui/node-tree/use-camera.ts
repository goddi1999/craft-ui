import { animate, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useRef } from 'react'

import { mixPose, toPan, toTransform } from './node-tree.camera'
import type { Pose } from './node-tree.types'

type Ease = (progress: number) => number

/** Moves the scene by writing its transform directly, so a camera move never renders React. */
export function useCamera() {
  const pan = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const pose = useRef<Pose | null>(null)
  const move = useRef<AnimationPlaybackControls | null>(null)

  const apply = (next: Pose) => {
    pose.current = next
    if (pan.current) pan.current.style.transform = toPan(next)
    if (scene.current) scene.current.style.transform = toTransform(next)
  }

  /** From wherever it is now, also in the middle of another move. */
  const moveTo = (next: Pose, seconds: number, ease: Ease) => {
    move.current?.stop()
    const from = pose.current
    if (seconds === 0 || !from) return apply(next)
    move.current = animate(0, 1, {
      duration: seconds,
      ease,
      onUpdate: (t) => apply(mixPose(from, next, t)),
    })
  }

  const turn = (change: (current: Pose) => Pose) => {
    move.current?.stop()
    if (pose.current) apply(change(pose.current))
  }

  useEffect(() => () => move.current?.stop(), [])

  return { pan, scene, moveTo, turn }
}
