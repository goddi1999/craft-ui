import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { FLICK, GLIDE, JELLY, REST } from './jelly-compare.constants'
import { toKeyTarget, toShare } from './jelly-compare.utils'

type Drag = { pointer: number; at: number; time: number; speed: number }

const shareAt = (event: PointerEvent<HTMLDivElement>) => {
  const box = event.currentTarget.getBoundingClientRect()
  return toShare((event.clientX - box.left) / box.width)
}

/** The knob follows the hand exactly; the ends of the line follow the knob on a spring. */
export function useJellyLine(start: number) {
  const reduced = useReducedMotion() === true
  const knob = useMotionValue(start)
  const spring = useSpring(knob, JELLY)
  const drag = useRef<Drag | null>(null)
  const goal = useRef(start)
  const [share, setShare] = useState(start)
  const [held, setHeld] = useState(false)
  // whole percents are enough for the tags and for screen readers
  useMotionValueEvent(knob, 'change', (next) => setShare(Math.round(next * 100) / 100))

  const glide = (to: number) => {
    goal.current = to
    if (reduced) knob.jump(to)
    else animate(knob, to, GLIDE)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const at = shareAt(event)
    drag.current = { pointer: event.pointerId, at, time: event.timeStamp, speed: 0 }
    setHeld(true)
    glide(at)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (state?.pointer !== event.pointerId) return
    const at = shareAt(event)
    const seconds = Math.max(1, event.timeStamp - state.time) / 1000
    drag.current = { ...state, at, time: event.timeStamp, speed: (at - state.at) / seconds }
    goal.current = at
    knob.stop()
    knob.set(at)
  }

  const handleRelease = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (state?.pointer !== event.pointerId) return
    drag.current = null
    setHeld(false)
    const flicked = Math.abs(state.speed) > FLICK && event.timeStamp - state.time < REST
    if (event.type === 'pointerup' && flicked) glide(state.speed > 0 ? 1 : 0)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = toKeyTarget(event.key, goal.current)
    if (target === undefined) return
    event.preventDefault()
    glide(target)
  }

  return {
    knob,
    ends: reduced ? knob : spring,
    share,
    held,
    reduced,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handleRelease,
      onPointerCancel: handleRelease,
      onKeyDown: handleKeyDown,
    },
  }
}
