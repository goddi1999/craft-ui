import { RETRO_CONTROLLER_TOKENS } from './retro-controller.constants'
import type { RetroControllerPaint } from './retro-controller.types'

let probe: CanvasRenderingContext2D | null = null

/** Any CSS colour, `oklch()` included, as an `rgb()` string that three.js can read. */
export function toRgb(color: string) {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probe) return 'rgb(128, 128, 128)'
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const [red, green, blue] = probe.getImageData(0, 0, 1, 1).data
  return `rgb(${red}, ${green}, ${blue})`
}

/** The controller's colours as they are right now on this element: theme and variants applied. */
export function readPaint(element: Element): RetroControllerPaint {
  const style = getComputedStyle(element)
  const names = Object.keys(RETRO_CONTROLLER_TOKENS) as (keyof RetroControllerPaint)[]
  return Object.fromEntries(
    names.map((name) => [name, toRgb(style.getPropertyValue(RETRO_CONTROLLER_TOKENS[name]))]),
  ) as RetroControllerPaint
}

/** Calls back when the page switches between light and dark, by class or by system setting. */
export function watchTheme(onChange: () => void) {
  const classes = new MutationObserver(onChange)
  classes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  system.addEventListener('change', onChange)
  return () => {
    classes.disconnect()
    system.removeEventListener('change', onChange)
  }
}
