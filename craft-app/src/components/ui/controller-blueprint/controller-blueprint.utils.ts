import { RESOLUTION } from './controller-blueprint.constants'
import type { Pose } from './controller-blueprint.types'

/**
 * A pose as one transform with a fixed function list, so any two poses interpolate. It puts the
 * focus point in the middle of the viewport, then turns and scales the sheet around it. The
 * sheet is laid out `RESOLUTION` times larger than the viewport, so close-ups stay sharp.
 */
export function poseTransform({ x, y, zoom, rotate = 0, tiltX = 0, tiltY = 0 }: Pose) {
  return `translate(50cqw, 50cqh) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotate(${rotate}deg) scale(${zoom / RESOLUTION}) translate(${-x}%, ${-y}%)`
}

/** Types `text` into `el` one character at a time. Stops quietly when `alive` turns false. */
export function typeText(el: Element, text: string, perChar: number, alive: () => boolean) {
  return new Promise<void>((resolve) => {
    let shown = 0
    el.textContent = ''
    const tick = () => {
      if (!alive()) return resolve()
      shown += 1
      el.textContent = text.slice(0, shown)
      if (shown >= text.length) resolve()
      else window.setTimeout(tick, perChar)
    }
    tick()
  })
}

export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))
