import { flushSync } from 'react-dom'

import type { ThemeSwitchTheme, ThemeSwitchVariant } from './theme-switch.types'
import './theme-transition.css'

const TRANSITION_MS = 520
const TRANSITION_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

/** Where the new appearance starts and ends, as clip-path frames over the whole page. */
function clipFrames(variant: ThemeSwitchVariant, next: ThemeSwitchTheme, trigger: HTMLElement) {
  const width = window.innerWidth
  const height = window.innerHeight
  const rect = trigger.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2

  switch (variant) {
    case 'reveal': {
      const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
      return [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
    }
    case 'eclipse': {
      // a disc that covers the page slides across from the side the icon leans away from
      const radius = Math.hypot(width, height) / 2
      const start = width / 2 + (next === 'dark' ? 2 : -2) * radius
      return [`circle(${radius}px at ${start}px 50%)`, `circle(${radius}px at ${width / 2}px 50%)`]
    }
    case 'split':
      return ['inset(0 50% 0 50%)', 'inset(0 0 0 0)']
    case 'rise':
      return ['inset(100% 0 0 0)', 'inset(0 0 0 0)']
  }
}

/**
 * Applies a theme inside a view transition: the new page opens over the old one, from the button.
 * Without support for it, or under reduced motion, the theme just changes.
 */
export function runThemeTransition(
  apply: () => void,
  variant: ThemeSwitchVariant,
  next: ThemeSwitchTheme,
  trigger: HTMLElement,
) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced) {
    apply()
    return
  }
  const root = document.documentElement
  const frames = clipFrames(variant, next, trigger)
  root.dataset.themeTransition = variant
  const transition = document.startViewTransition(() => flushSync(apply))
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: frames },
        {
          duration: TRANSITION_MS,
          easing: TRANSITION_EASE,
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {})
  transition.finished
    .catch(() => {})
    .finally(() => {
      delete root.dataset.themeTransition
    })
}
