import { useLayoutEffect, useRef, type RefObject } from 'react'

import {
  EASE_FADE,
  EASE_FLASH,
  EASE_TRAVEL,
  FADE_IN,
  FADE_OUT_END,
  FADE_OUT_START,
  FLASH_END,
  FLASH_PEAK,
  REFERENCE_PERIOD,
  STILL_AT,
  TRAVEL,
} from './magic-transform.constants'
import type { Particle, ResultPose } from './magic-transform.types'

type LoopOptions = {
  /** Seconds per document. */
  period: number
  /** Card width plus spacing: how far the conveyor moves in one period. */
  pitch: number
  results: readonly ResultPose[]
  particles: readonly Particle[]
  running: boolean
  /** Park on a still of the burst instead of the current frame. */
  still: boolean
}

/**
 * Drives the whole scene with Web Animations that share one clock, so the conveyor and
 * every burst stay in step, survive prop changes, and pause together.
 */
export function useTransformLoop(
  rootRef: RefObject<HTMLDivElement | null>,
  { period, pitch, results, particles, running, still }: LoopOptions,
) {
  // ms into the loop; 0 = a document's leading edge reaches the axis
  const phase = useRef(0)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || typeof root.animate !== 'function') return

    const ms = period * 1000
    // the burst keeps its measured length unless the loop is too short for it
    const squeeze = Math.min(1, period / REFERENCE_PERIOD)
    const at = (seconds: number) => Math.min(1, (seconds * squeeze) / period)
    const loop = { duration: ms, iterations: Infinity, fill: 'both' as const }
    const pick = (name: string) =>
      Array.from(root.querySelectorAll<HTMLElement>(`[data-mt="${name}"]`))

    const animations: Animation[] = []
    for (const track of pick('track')) {
      animations.push(
        track.animate(
          [{ transform: 'translateX(0px)' }, { transform: `translateX(${pitch * 2}px)` }],
          { ...loop, duration: ms * 2, easing: 'linear' },
        ),
      )
    }
    for (const flash of pick('flash')) {
      animations.push(
        flash.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 1, offset: at(FLASH_PEAK), easing: EASE_FLASH },
            { opacity: 0, offset: at(FLASH_END) },
            { opacity: 0, offset: 1 },
          ],
          loop,
        ),
      )
    }
    for (const burst of pick('burst')) {
      animations.push(
        burst.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 1, offset: at(FADE_IN) },
            { opacity: 1, offset: at(FADE_OUT_START), easing: EASE_FADE },
            { opacity: 0, offset: at(FADE_OUT_END) },
            { opacity: 0, offset: 1 },
          ],
          loop,
        ),
      )
    }
    const fly = (element: HTMLElement, from: string, to: string) =>
      element.animate(
        [
          { transform: from, offset: 0, easing: EASE_TRAVEL },
          { transform: to, offset: at(TRAVEL) },
          { transform: to, offset: 1 },
        ],
        loop,
      )
    pick('result').forEach((element, index) => {
      const pose = results[index]
      if (pose) animations.push(fly(element, pose.from, pose.to))
    })
    pick('particle').forEach((element, index) => {
      const particle = particles[index]
      if (particle) animations.push(fly(element, particle.from, particle.to))
    })

    if (still) {
      for (const animation of animations) {
        animation.pause()
        animation.currentTime = STILL_AT * squeeze * 1000
      }
    } else {
      // created in the same task, so they all become ready on the same frame and stay in step
      for (const animation of animations) {
        if (!running) animation.pause()
        animation.currentTime = phase.current
      }
    }

    return () => {
      // read the phase back from the scene itself, so a seek from outside is kept too
      if (!still) phase.current = Number(animations[0]?.currentTime ?? phase.current)
      for (const animation of animations) animation.cancel()
    }
  }, [rootRef, period, pitch, results, particles, running, still])
}
