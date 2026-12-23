import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

import { DRAG, DRAG_SLOP, KEY_TURN } from './node-tree.constants'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Turns with the pointer or the arrow keys, and keeps a drag from ending as a click. */
export function useOrbit(onTurn: (dx: number, dy: number) => void) {
  const press = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null)
  const dragged = useRef(false)

  const end = () => {
    press.current = null
  }

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      dragged.current = false
      if (press.current || event.button !== 0) return
      press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const start = press.current
      if (!start || start.id !== event.pointerId) return
      const dx = event.clientX - start.x
      const dy = event.clientY - start.y
      if (!start.dragging) {
        if (Math.hypot(dx, dy) < DRAG_SLOP) return
        start.dragging = true
        dragged.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      start.x = event.clientX
      start.y = event.clientY
      onTurn(dx, dy)
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      if (!dragged.current) return
      dragged.current = false
      event.stopPropagation()
    },
    onArrowKey: (event: KeyboardEvent<HTMLElement>) => {
      const way = ARROWS[event.key]
      if (!way) return
      event.preventDefault()
      onTurn((way[0] * KEY_TURN) / DRAG.speed, (way[1] * KEY_TURN) / DRAG.speed)
    },
  }
}
