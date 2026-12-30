import { useRef, useState, type PointerEvent } from 'react'
import { animate, useMotionValue } from 'motion/react'

import { DRAG_SLOP, ROW, SETTLE } from './duration-field.constants'
import { clamp, resist } from './duration-field.utils'

type Options = {
  /** Where the column stands, in rows. Between two rows for a time like 12 minutes. */
  at: number
  rows: number
  disabled: boolean
  onPick: (row: number) => void
  onDragChange: (isDragging: boolean) => void
}

/** Rolls a column under the pointer, one row per ROW px, and lets it run on after a flick. */
export function useColumnDrag({ at, rows, disabled, onPick, onDragChange }: Options) {
  const position = useMotionValue(at)
  const press = useRef<{ id: number; y: number; from: number; isDrag: boolean } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  /** Stays true until the column has shrunk back, so digits and column never show together. */
  const [isRolling, setIsRolling] = useState(false)

  const pick = (to: number) => onPick(clamp(Math.round(to), 0, rows - 1))

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled || event.button !== 0 || press.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    press.current = { id: event.pointerId, y: event.clientY, from: at, isDrag: false }
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = press.current
    if (!current || current.id !== event.pointerId) return
    const moved = event.clientY - current.y
    if (!current.isDrag) {
      if (Math.abs(moved) < DRAG_SLOP) return
      press.current = { ...current, y: event.clientY, isDrag: true }
      position.jump(current.from)
      setIsDragging(true)
      setIsRolling(true)
      onDragChange(true)
      return
    }
    const to = resist(current.from - moved / ROW, rows - 1)
    position.set(to)
    pick(to)
  }

  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    const current = press.current
    if (!current || current.id !== event.pointerId) return
    press.current = null
    if (!current.isDrag) return
    // a flick runs on for up to two rows
    const target = clamp(
      Math.round(position.get() + clamp(position.getVelocity() * 0.12, -2, 2)),
      0,
      rows - 1,
    )
    animate(position, target, SETTLE)
    onPick(target)
    setIsDragging(false)
    onDragChange(false)
  }

  return {
    position,
    isDragging,
    isRolling,
    onRolledBack: () => setIsRolling(false),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  }
}
