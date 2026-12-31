import { useInView, useReducedMotion } from 'motion/react'
import { useEffectEvent, useLayoutEffect, useRef } from 'react'

import { usePlayhead } from '@/hooks'
import { clamp } from '@/lib/film'

import type { TextMotionProps } from './text-dna.types'

type TextMotionOptions = TextMotionProps & {
  /** Seconds from the first to the last movement. */
  duration: number
  /** Seconds the end stands before a loop starts over. */
  rest?: number
  /** The moment shown when nothing may move. Without it, the end. */
  still?: number
  /** Draws the block at a moment. It must depend on nothing but the time. */
  draw: (time: number) => void
}

/**
 * The clock of a block. It writes to the elements and never renders React, runs only on screen, and
 * with reduced motion the end is simply there.
 */
export function useTextMotion<E extends HTMLElement = HTMLSpanElement>({
  duration,
  rest = 1.2,
  still = duration,
  draw,
  play = true,
  loop = false,
  speed = 1,
  delay = 0,
  progress,
}: TextMotionOptions) {
  const root = useRef<E>(null)
  const isReduced = useReducedMotion() === true
  const isInView = useInView(root, { amount: 0.4 })
  const isDriven = progress !== undefined
  const show = (time: number) => draw(clamp(time - delay, 0, duration))

  const clock = usePlayhead({
    duration: delay + duration,
    active: play && isInView && !isDriven && !isReduced,
    autoPlay: true,
    loop,
    hold: rest,
    speed,
    onFrame: show,
  })

  const redraw = useEffectEvent(() => {
    if (isDriven) draw(clamp(progress) * duration)
    // a clock that has run out stays at the end, even when a longer text comes in
    else if (isReduced) draw(still)
    else if (!clock.playing) draw(duration)
    else show(clock.move((time) => time))
  })
  // before the first paint, so nothing flashes up in its end state
  useLayoutEffect(() => redraw())

  return root
}
