import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'

import { HOME } from './swipe-backspace.constants'
import { countWords, dropLast, splitWords } from './swipe-backspace.utils'

/** A word counts from a little before its mark, in px. */
const EARLY = 4

type WordScrubOptions = {
  text: string
  onChange: (text: string) => void
  holdDelay: number
  wordDistance: number
}

/**
 * Backspace that works both ways. A tap takes one character. Held, the key becomes a handle:
 * to the left it strikes out word after word, to the right it gives them back, and letting go
 * takes out what is struck. With a keyboard, the arrow keys do the same and Enter confirms.
 */
export function useWordScrub({ text, onChange, holdDelay, wordDistance }: WordScrubOptions) {
  const rowRef = useRef<HTMLDivElement>(null)
  const keyRef = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const [active, setActive] = useState(false)
  const [count, setCount] = useState(0)
  const [{ travel, keyWidth }, setSizes] = useState({ travel: 0, keyWidth: 0 })
  const start = useRef<number | null>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const words = countWords(text)
  const step = words ? Math.min(wordDistance, travel / words) : wordDistance

  const measure = () => {
    const width = keyRef.current?.offsetWidth ?? 0
    return { travel: (rowRef.current?.offsetWidth ?? 0) - width, keyWidth: width }
  }

  const open = () => {
    setSizes(measure())
    setCount(0)
    setActive(true)
  }

  const close = (apply: boolean) => {
    window.clearTimeout(timer.current)
    start.current = null
    if (!active) return
    if (apply && count) onChange(splitWords(text, count).kept)
    setActive(false)
    setCount(0)
    if (reduced) x.jump(0)
    else animate(x, 0, HOME)
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || start.current !== null) return
    event.currentTarget.setPointerCapture(event.pointerId)
    x.stop()
    x.jump(0)
    start.current = event.clientX
    if (words) timer.current = window.setTimeout(open, holdDelay)
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (!active || start.current === null) return
    const reach = Math.min(travel, words * step)
    const moved = Math.min(reach, Math.max(0, start.current - event.clientX))
    x.set(-moved)
    setCount(Math.min(words, Math.floor((moved + EARLY) / step)))
  }

  const handlePointerUp = () => {
    if (start.current === null) return
    if (active) close(true)
    else {
      window.clearTimeout(timer.current)
      start.current = null
      onChange(dropLast(text))
    }
  }

  const select = (next: number) => {
    const room = measure().travel
    if (!active) open()
    const chosen = Math.min(words, Math.max(0, next))
    setCount(chosen)
    // keys jump: they are pressed too often for a slide
    x.jump(-chosen * Math.min(wordDistance, room / Math.max(1, words)))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft' && words) select(count + 1)
    else if (event.key === 'ArrowRight' && active) select(count - 1)
    else if (event.key === 'Escape' && active) close(false)
    else if (event.key === 'Enter' || event.key === ' ') {
      if (active) close(true)
      else onChange(dropLast(text))
    } else return
    event.preventDefault()
  }

  return {
    rowRef,
    keyRef,
    x,
    active,
    count,
    travel,
    keyWidth,
    step,
    ...splitWords(text, count),
    keyHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: () => close(false),
      onKeyDown: handleKeyDown,
      onBlur: () => close(false),
      onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
    },
  }
}
