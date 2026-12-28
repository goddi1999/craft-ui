import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'

import { clamp } from './clamped-slider.utils'

const SETTLE = { type: 'spring', duration: 0.4, bounce: 0.12 } as const
/** Px around the grip that count as grabbing it: the pill then keeps its distance to the pointer. */
const GRAB = 28

type PillDragOptions = {
  /** Where the value lies, 0 to 1. */
  progress: number
  minPill: number
  disabled: boolean
  onDrag: (progress: number) => void
}

/** Lets the pill's edge follow the pointer, and rest on the value once it is let go. */
export function usePillDrag({ progress, minPill, disabled, onDrag }: PillDragOptions) {
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [room, setRoom] = useState(0)
  const [dragging, setDragging] = useState(false)
  const edge = useMotionValue(minPill)
  const grabbed = useRef(0)
  const instant = useRef(true)

  useEffect(() => {
    const element = track.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      instant.current = true
      setRoom(element.clientWidth)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const rest = minPill + progress * Math.max(0, room - minPill)

  useEffect(() => {
    if (dragging || !room) return
    if (instant.current || reduced) {
      instant.current = false
      edge.jump(rest)
      return
    }
    const settle = animate(edge, rest, SETTLE)
    return () => settle.stop()
  }, [dragging, edge, reduced, rest, room])

  const follow = (event: PointerEvent) => {
    const box = track.current?.getBoundingClientRect()
    if (!box) return
    const next = clamp(event.clientX - box.left - grabbed.current, minPill, room)
    edge.set(next)
    onDrag(room > minPill ? (next - minPill) / (room - minPill) : 0)
  }

  const handleDown = (event: PointerEvent) => {
    const box = track.current?.getBoundingClientRect()
    if (disabled || !box || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const offset = event.clientX - box.left - edge.get()
    grabbed.current = Math.abs(offset) < GRAB ? offset : 0
    setDragging(true)
    follow(event)
  }

  const handleMove = (event: PointerEvent) => {
    if (dragging && event.currentTarget.hasPointerCapture(event.pointerId)) follow(event)
  }

  return {
    track,
    edge,
    room,
    dragging,
    /** The next change of the value moves the pill without a spring: for keys. */
    skipMotion: () => {
      instant.current = true
    },
    handlers: {
      onPointerDown: handleDown,
      onPointerMove: handleMove,
      onPointerUp: () => setDragging(false),
      onPointerCancel: () => setDragging(false),
    },
  }
}
