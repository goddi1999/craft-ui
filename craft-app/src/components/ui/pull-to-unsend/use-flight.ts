import { useState } from 'react'
import { animate, useMotionValue, useSpring, type AnimationPlaybackControls } from 'motion/react'

import { BACK, EASE_OUT, INTO_FIELD, OUT_OF_FIELD, TRAIL } from './pull-to-unsend.constants'
import type { Flight } from './pull-to-unsend.types'
import { clamp } from './pull-to-unsend.utils'

/** Moves one message between the thread and the field, and says when it has arrived. */
export function useFlight() {
  const [flight, setFlight] = useState<Flight | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  /** 0 is solid with light text, 1 is glass with dark text. In between the edge runs across. */
  const glass = useMotionValue(0)
  /** 0 is a selected word, 1 a message in the thread, a little more once it is lifted. */
  const size = useMotionValue(1)
  const trailX = useSpring(x, TRAIL)
  const trailY = useSpring(y, TRAIL)

  const place = (at: { x: number; y: number }, isGlass: boolean, startSize: number) => {
    x.jump(at.x)
    y.jump(at.y)
    trailX.jump(at.x)
    trailY.jump(at.y)
    glass.jump(isGlass ? 1 : 0)
    size.jump(startSize)
  }

  const land = async (parts: AnimationPlaybackControls[], onLand?: () => void) => {
    await Promise.all(parts)
    onLand?.()
    setFlight(null)
  }

  /** Under the finger. The colour turns within the first px of the way. */
  const follow = (to: { x: number; y: number }, moved: number) => {
    const lifted = clamp((moved - 4) / 20, 0, 1)
    x.set(to.x)
    y.set(to.y)
    glass.set(lifted)
    size.set(1 + lifted * 0.1)
  }

  const lift = (next: Flight) => {
    place(next.rest, false, 1)
    setFlight(next)
  }

  const goBack = (from: Flight) => {
    setFlight({ ...from, phase: 'back' })
    void land([
      animate(x, from.rest.x, BACK),
      animate(y, from.rest.y, BACK),
      animate(glass, 0, { duration: 0.2, ease: EASE_OUT }),
      animate(size, 1, { duration: 0.2, ease: EASE_OUT }),
    ])
  }

  const goIntoField = (from: Flight, onLand: () => void) => {
    setFlight({ ...from, phase: 'unsend' })
    void land(
      [
        animate(x, from.inField.x, INTO_FIELD.x),
        animate(y, from.inField.y, INTO_FIELD.y),
        animate(glass, 1, { duration: 0.15, ease: EASE_OUT }),
        animate(size, 0, { duration: 0.35, delay: 0.1, ease: EASE_OUT }),
      ],
      onLand,
    )
  }

  const goIntoThread = (next: Flight) => {
    place(next.inField, true, 0)
    setFlight(next)
    void land([
      animate(x, next.rest.x, OUT_OF_FIELD.x),
      animate(y, next.rest.y, OUT_OF_FIELD.y),
      animate(glass, 0, { duration: 0.22, delay: 0.24, ease: 'linear' }),
      animate(size, [0, 1.12, 1], { duration: 0.5, times: [0, 0.35, 1], ease: 'easeOut' }),
    ])
  }

  return {
    flight,
    motion: { x, y, trailX, trailY, glass, size },
    lift,
    follow,
    goBack,
    goIntoField,
    goIntoThread,
    stop: () => setFlight(null),
  }
}

export type FlightMotion = ReturnType<typeof useFlight>['motion']
