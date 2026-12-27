import { useEffect, useEffectEvent, type RefObject } from 'react'

import { ARROWS, USES_ARROWS } from './card-stack.constants'
import type { ArrowKey } from './card-stack.types'

const isArrow = (key: string): key is ArrowKey => key in ARROWS

/**
 * Arrow keys for a stack that has the focus or lies under the pointer. Everywhere else, and in
 * fields and sliders, the keys keep doing what they always do.
 */
export function useArrowKeys(
  root: RefObject<HTMLElement | null>,
  enabled: boolean,
  onArrow: (key: ArrowKey) => void,
) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const { key, target } = event
    if (!isArrow(key) || event.defaultPrevented) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (!root.current || !(target instanceof Element) || target.closest(USES_ARROWS)) return
    if (!root.current.contains(target) && !root.current.matches(':hover')) return
    // or the page would scroll away under the stack
    event.preventDefault()
    onArrow(key)
  })

  useEffect(() => {
    if (!enabled) return
    const listen = (event: KeyboardEvent) => handleKeyDown(event)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [enabled])
}
