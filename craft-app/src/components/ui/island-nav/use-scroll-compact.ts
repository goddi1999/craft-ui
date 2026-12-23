import { useRef, useState, type UIEvent } from 'react'

import { SCROLL_MIN_DELTA, SCROLL_THRESHOLD } from './island-nav.constants'

/**
 * Turns the scroll direction into `compact`: true while scrolling down, false again on the way
 * up or at the top. Put `onScroll` on the scrolling element.
 */
export function useScrollCompact(threshold = SCROLL_THRESHOLD) {
  const [compact, setCompact] = useState(false)
  const lastTop = useRef(0)

  const handleScroll = (event: UIEvent<HTMLElement>) => {
    const top = event.currentTarget.scrollTop
    const delta = top - lastTop.current
    if (Math.abs(delta) < SCROLL_MIN_DELTA) return
    lastTop.current = top
    setCompact(delta > 0 && top > threshold)
  }

  return { compact, onScroll: handleScroll }
}
