import { useRef, type PointerEvent } from 'react'

import { isSentBack, toDragged } from './card-swap.utils'

type Drag = { pointer: number; x: number; y: number; at: number }

/**
 * Drags the front card. The transform is written straight to the element, so a drag does not
 * render; clearing it hands the card back to its slot, and the transition carries it there.
 */
export function useDragToBack(onSendBack: () => void) {
  const drag = useRef<Drag | null>(null)

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (drag.current || event.button !== 0) return
    // the card keeps the pointer, also outside the stack
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.style.transition = 'none'
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current
    if (start?.pointer !== event.pointerId) return
    event.currentTarget.style.transform = toDragged(event.clientX - start.x, event.clientY - start.y)
  }

  const handleRelease = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current
    if (start?.pointer !== event.pointerId) return
    drag.current = null
    event.currentTarget.style.transition = ''
    event.currentTarget.style.transform = ''
    if (event.type === 'pointercancel') return
    const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y)
    if (isSentBack(distance, event.timeStamp - start.at)) onSendBack()
  }

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handleRelease,
    onPointerCancel: handleRelease,
  }
}
