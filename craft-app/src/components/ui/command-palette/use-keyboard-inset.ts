import { useEffect } from 'react'
import type { RefObject } from 'react'

/** Lifts a bar that is fixed to the screen above the phone's keyboard. */
export function useKeyboardInset(rootRef: RefObject<HTMLElement | null>, isActive: boolean) {
  useEffect(() => {
    const root = rootRef.current
    const viewport = window.visualViewport
    if (!root || !viewport || !isActive) return
    if (getComputedStyle(root).position !== 'fixed') return

    const update = () => {
      const covered = window.innerHeight - viewport.height - viewport.offsetTop
      root.style.setProperty('--keyboard-inset', `${Math.max(0, covered)}px`)
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      root.style.removeProperty('--keyboard-inset')
    }
  }, [rootRef, isActive])
}
