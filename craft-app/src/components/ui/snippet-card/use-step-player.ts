import { useMotionValue } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { clampStep } from './snippet-card.utils'

type StepPlayerOptions = {
  count: number
  step?: number
  defaultStep: number
  onStepChange?: (step: number) => void
  autoPlay: boolean
  loop: boolean
  /** Duration of each step in ms. */
  durationOf: (step: number) => number
}

// a hidden tab pauses rAF; do not jump a whole step when it comes back
const MAX_FRAME_MS = 100

/**
 * Step state (controlled or not) plus a rAF timer. `progress` is a 0–1 motion value for the
 * current step, so the progress bar fills without re-rendering React.
 */
export function useStepPlayer({
  count,
  step: controlledStep,
  defaultStep,
  onStepChange,
  autoPlay,
  loop,
  durationOf,
}: StepPlayerOptions) {
  const [innerStep, setInnerStep] = useState(() => clampStep(defaultStep, count))
  const step = clampStep(controlledStep ?? innerStep, count)
  const [playing, setPlaying] = useState(autoPlay)
  const progress = useMotionValue(0)
  const elapsed = useRef(0)

  // follow the prop when a parent toggles autoplay
  const [lastAutoPlay, setLastAutoPlay] = useState(autoPlay)
  if (lastAutoPlay !== autoPlay) {
    setLastAutoPlay(autoPlay)
    setPlaying(autoPlay)
  }

  const goTo = useCallback(
    (next: number) => {
      const target = clampStep(next, count)
      elapsed.current = 0
      progress.set(0)
      if (controlledStep === undefined) setInnerStep(target)
      onStepChange?.(target)
    },
    [count, controlledStep, onStepChange, progress],
  )

  const isLast = step >= count - 1
  const next = useCallback(() => {
    if (isLast) goTo(loop ? 0 : step)
    else goTo(step + 1)
  }, [goTo, isLast, loop, step])
  const prev = useCallback(() => {
    if (step === 0) goTo(loop ? count - 1 : 0)
    else goTo(step - 1)
  }, [count, goTo, loop, step])

  // a new step (from anywhere, also a controlled prop) starts its timer from zero
  useEffect(() => {
    elapsed.current = 0
    progress.set(0)
  }, [step, progress])

  const duration = durationOf(step)
  const atEnd = isLast && !loop

  useEffect(() => {
    if (!playing || count < 2) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      elapsed.current += Math.min(now - last, MAX_FRAME_MS)
      last = now
      const value = Math.min(1, elapsed.current / Math.max(1, duration))
      progress.set(value)
      if (value >= 1) {
        if (atEnd) {
          setPlaying(false)
          return
        }
        next()
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, duration, atEnd, next, progress, count])

  const toggle = useCallback(() => {
    // replay from the start once a non-looping tutorial has finished
    if (!playing && atEnd && elapsed.current >= duration) goTo(0)
    setPlaying(!playing)
  }, [atEnd, duration, goTo, playing])

  return { step, playing, setPlaying, toggle, goTo, next, prev, progress }
}
