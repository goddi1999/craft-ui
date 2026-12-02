import { animate, useMotionValue, useMotionValueEvent } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { DECK_SPRING, WHEEL_PER_CARD, WHEEL_SETTLE_MS } from './post-deck.constants'
import { clamp } from './post-deck.utils'

type Options = {
  count: number
  defaultIndex: number
  reduced: boolean
  /** The element that takes wheel input; only listened to while `wheelActive`. */
  wheelTarget: RefObject<HTMLElement | null>
  wheelActive: boolean
  onIndexChange?: (index: number) => void
}

/**
 * The deck's position as a float: 0 has the first post in front, 1.5 is halfway between the
 * second and third. Wheel input moves it freely and it settles on a card after a pause.
 */
export function usePostDeck({
  count,
  defaultIndex,
  reduced,
  wheelTarget,
  wheelActive,
  onIndexChange,
}: Options) {
  const last = Math.max(count - 1, 0)
  const start = clamp(defaultIndex, 0, last)
  const position = useMotionValue(start)
  const [index, setIndex] = useState(start)
  const target = useRef(start)

  useMotionValueEvent(position, 'change', (value) => {
    const next = clamp(Math.round(value), 0, last)
    if (next === index) return
    setIndex(next)
    onIndexChange?.(next)
  })

  const moveTo = (value: number, settle = true) => {
    const next = clamp(settle ? Math.round(value) : value, 0, last)
    target.current = next
    if (reduced) position.jump(Math.round(next))
    else animate(position, next, DECK_SPRING)
  }

  const go = (next: number) => moveTo(next)

  // wheel: a non-passive listener so the page does not scroll while the deck does
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const moveRef = useRef(moveTo)
  useEffect(() => {
    moveRef.current = moveTo
  })
  useEffect(() => {
    const element = wheelTarget.current
    if (!element || !wheelActive) return
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (!delta) return
      event.preventDefault()
      const scale = event.deltaMode === 1 ? 40 : 1
      moveRef.current(target.current + (delta * scale) / WHEEL_PER_CARD, false)
      clearTimeout(settleTimer.current)
      settleTimer.current = setTimeout(() => moveRef.current(target.current), WHEEL_SETTLE_MS)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      element.removeEventListener('wheel', onWheel)
      clearTimeout(settleTimer.current)
    }
  }, [wheelTarget, wheelActive])

  return { position, index, go, last }
}
