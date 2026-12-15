import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import {
  CLICK_SLOP,
  GLIDE,
  INSTANT,
  MAX_GLIDE,
  PAGE,
  SETTLE,
  TICK_GAP,
} from './ruler-dial.constants'
import { clamp, rubber } from './ruler-dial.utils'

type UseRulerOptions = {
  min: number
  max: number
  value: number | undefined
  defaultValue: number
  momentum: number
  disabled: boolean
  onValueChange: ((value: number) => void) | undefined
  onValueCommit: ((value: number) => void) | undefined
}

type Drag = { pointerId: number; startX: number; startPosition: number }

/**
 * The ruler's position as a motion value, in ticks, so it can sit between two values while it
 * moves. Dragging sets it directly; letting go, keys and outside changes spring it to a tick.
 */
export function useRuler({
  min,
  max,
  value,
  defaultValue,
  momentum,
  disabled,
  onValueChange,
  onValueCommit,
}: UseRulerOptions) {
  const instant = useReducedMotion() === true
  const first = clamp(value ?? defaultValue, min, max)
  const position = useMotionValue(first)
  const [shown, setShown] = useState(first)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<Drag | null>(null)
  // the last value told to the parent, so its echo does not restart the spring
  const reported = useRef(first)

  useMotionValueEvent(position, 'change', (latest) => {
    const next = clamp(Math.round(latest), min, max)
    if (next === reported.current) return
    reported.current = next
    setShown(next)
    onValueChange?.(next)
  })

  const settle = (target: number, velocity = 0) =>
    animate(position, target, instant ? INSTANT : { ...SETTLE, velocity })

  useEffect(() => {
    if (value === undefined || drag.current || value === reported.current) return
    const controls = animate(position, clamp(value, min, max), instant ? INSTANT : SETTLE)
    return () => controls.stop()
  }, [value, min, max, instant, position])

  const goTo = (target: number, velocity?: number) => {
    const next = clamp(Math.round(target), min, max)
    settle(next, velocity)
    onValueCommit?.(next)
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled || event.button !== 0 || drag.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    position.stop()
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: position.get(),
    }
    setDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    const travelled = (event.clientX - current.startX) / TICK_GAP
    position.set(rubber(current.startPosition - travelled, min, max))
  }

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    drag.current = null
    setDragging(false)

    const clicked = Math.abs(event.clientX - current.startX) < CLICK_SLOP
    if (event.type === 'pointerup' && clicked) {
      // a click brings the tick under the pointer to the needle
      const box = event.currentTarget.getBoundingClientRect()
      const fromNeedle = event.clientX - (box.left + box.width / 2)
      goTo(position.get() + fromNeedle / TICK_GAP)
      return
    }
    const velocity = position.getVelocity()
    const glide = clamp(velocity * GLIDE, -MAX_GLIDE, MAX_GLIDE) * momentum
    goTo(position.get() + glide, velocity)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return
    const targets: Record<string, number> = {
      ArrowRight: shown + 1,
      ArrowUp: shown + 1,
      ArrowLeft: shown - 1,
      ArrowDown: shown - 1,
      PageUp: shown + PAGE,
      PageDown: shown - PAGE,
      Home: min,
      End: max,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    const next = clamp(target, min, max)
    // keys repeat quickly, so they jump rather than spring
    position.jump(next)
    if (next !== reported.current) {
      reported.current = next
      setShown(next)
      onValueChange?.(next)
    }
    onValueCommit?.(next)
  }

  return {
    position,
    shown,
    dragging,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerUp,
      onKeyDown: handleKeyDown,
    },
  }
}
