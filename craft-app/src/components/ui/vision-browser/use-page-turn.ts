import { useEffect, useEffectEvent, type RefObject } from 'react'

export type Turn = 1 | -1

/** Pixels past the edge that open the next page. */
const WHEEL_DISTANCE = 60
const TOUCH_DISTANCE = 70
/** Milliseconds without a wheel event after which a new scroll begins. */
const PAUSE = 200

/** If anything between `node` and `root` can still scroll this way. */
function canScroll(node: Element | null, root: Element, turn: Turn) {
  for (let at = node; at && at !== root; at = at.parentElement) {
    if (at.scrollHeight <= at.clientHeight || !/auto|scroll/.test(getComputedStyle(at).overflowY)) {
      continue
    }
    const left = turn === 1 ? at.scrollHeight - at.clientHeight - at.scrollTop : at.scrollTop
    if (left > 1) return true
  }
  return false
}

/**
 * Calls `onTurn` when someone scrolls on at the end of a page, or back at its start. The scroll has
 * to begin at the edge: one that only runs out there must not open the next page by accident.
 */
export function usePageTurn(root: RefObject<HTMLElement | null>, onTurn: (turn: Turn) => void) {
  const handleTurn = useEffectEvent(onTurn)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const stop = new AbortController()
    const { signal } = stop

    let last = -Infinity
    let isAtEdge = false
    let pulled = 0
    element.addEventListener(
      'wheel',
      ({ target, deltaX, deltaY, timeStamp, ctrlKey }) => {
        const isNew = timeStamp - last > PAUSE
        last = timeStamp
        if (ctrlKey || deltaY === 0 || Math.abs(deltaX) > Math.abs(deltaY)) return
        const turn = deltaY > 0 ? 1 : -1
        if (isNew) {
          pulled = 0
          isAtEdge = !canScroll(target as Element, element, turn)
        }
        if (!isAtEdge) return
        pulled += deltaY
        if (Math.abs(pulled) < WHEEL_DISTANCE) return
        // the rest of this scroll belongs to the page it opened
        isAtEdge = false
        handleTurn(turn)
      },
      { passive: true, signal },
    )

    /** Where the finger went down, and which ends of the page were in sight there. */
    let start: { x: number; y: number; atEnd: boolean; atStart: boolean } | null = null
    element.addEventListener(
      'touchstart',
      ({ touches, target }) => {
        const [{ clientX: x, clientY: y }] = touches
        const atEnd = !canScroll(target as Element, element, 1)
        const atStart = !canScroll(target as Element, element, -1)
        start = touches.length === 1 ? { x, y, atEnd, atStart } : null
      },
      { passive: true, signal },
    )
    element.addEventListener(
      'touchend',
      ({ changedTouches }) => {
        if (!start) return
        const [{ clientX, clientY }] = changedTouches
        const up = start.y - clientY
        const isUpright = Math.abs(up) > Math.abs(clientX - start.x)
        if (isUpright && up > TOUCH_DISTANCE && start.atEnd) handleTurn(1)
        if (isUpright && up < -TOUCH_DISTANCE && start.atStart) handleTurn(-1)
        start = null
      },
      { passive: true, signal },
    )
    return () => stop.abort()
  }, [root])
}
