import { type RefObject, useState } from 'react'
import { flushSync } from 'react-dom'

import type { StoreTheme } from './controller-store.types'

/** Only the phone takes part in the transition; the page around it stays as it is. */
const NAME = 'controller-store-phone'
export const REVEAL_CSS = `
:root[data-store-reveal]::view-transition-old(*),
:root[data-store-reveal]::view-transition-new(*) { animation: none; mix-blend-mode: normal; }
`

type Options = {
  phone: RefObject<HTMLElement | null>
  theme?: StoreTheme
  defaultTheme: StoreTheme
  onThemeChange?: (theme: StoreTheme) => void
}

/** The phone's appearance. A change opens as a circle from the button that was pressed. */
export function useStoreTheme({ phone, theme, defaultTheme, onThemeChange }: Options) {
  const [own, setOwn] = useState(defaultTheme)

  const apply = (next: StoreTheme) => {
    setOwn(next)
    onThemeChange?.(next)
  }

  const change = (next: StoreTheme, trigger: HTMLElement) => {
    const element = phone.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!element || still || !document.startViewTransition) return apply(next)

    const box = element.getBoundingClientRect()
    const button = trigger.getBoundingClientRect()
    const x = button.left + button.width / 2 - box.left
    const y = button.top + button.height / 2 - box.top
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))

    const root = document.documentElement
    root.dataset.storeReveal = ''
    element.style.setProperty('view-transition-name', NAME)
    const transition = document.startViewTransition(() => flushSync(() => apply(next)))
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius + 60}px at ${x}px ${y}px)`],
          },
          {
            duration: 520,
            easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
            pseudoElement: `::view-transition-new(${NAME})`,
          },
        ),
      )
      // a second press skips the running transition, which rejects `ready`
      .catch(() => undefined)
    transition.finished.finally(() => {
      element.style.removeProperty('view-transition-name')
      delete root.dataset.storeReveal
    })
  }

  return [theme ?? own, change] as const
}
