import { useLayoutEffect, type RefObject } from 'react'

import { WRAP, WRAP_MIN_PX } from './blank-text.constants'

type Spot = { left: number; top: number }

/**
 * Words glide when the blank pushes them onto another line. The blank's width eases by itself, so
 * words on its line already move with it; only a line break makes them jump, and that jump is
 * played back as a slide. Slides add up, so a new break mid-slide carries on from where words are.
 */
export function useSmoothWrap(root: RefObject<HTMLElement | null>, off: boolean) {
  useLayoutEffect(() => {
    const element = root.current
    if (!element || off) return
    const words = Array.from(element.children) as HTMLElement[]
    // offsets ignore transforms, so a slide that is still running never counts as a move
    const spots = () => words.map((word): Spot => ({ left: word.offsetLeft, top: word.offsetTop }))
    let last = spots()
    let width = element.clientWidth

    const observer = new ResizeObserver(() => {
      const now = spots()
      const before = last
      last = now
      // a resized container is not typing: take the new places and stay still
      if (element.clientWidth !== width) {
        width = element.clientWidth
        return
      }
      if (!now.some((spot, i) => Math.abs(spot.top - before[i].top) > WRAP_MIN_PX)) return
      words.forEach((word, i) => {
        const x = before[i].left - now[i].left
        const y = before[i].top - now[i].top
        if (!x && !y) return
        word.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], {
          ...WRAP,
          composite: 'add',
        })
      })
    })
    observer.observe(element)
    words.forEach((word) => observer.observe(word))
    return () => observer.disconnect()
  }, [root, off])
}
