import { CAPTION_DRIFT } from './highlights-carousel.constants'

export const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t ** 2 : 1 - (2 - 2 * t) ** 2 / 2)
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
export const easeOutQuint = (t: number) => 1 - (1 - t) ** 5

function findAll(root: HTMLElement, slot: string) {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`))
}

/** Where the track stands when each card is the chosen one. */
function getStops(viewport: HTMLElement) {
  const end = viewport.scrollWidth - viewport.clientWidth
  return findAll(viewport, 'highlights-card').map((card) => {
    const isStart = getComputedStyle(card).scrollSnapAlign.startsWith('start')
    const inset = isStart
      ? parseFloat(getComputedStyle(viewport).scrollPaddingInlineStart) || 0
      : (viewport.clientWidth - card.offsetWidth) / 2
    return Math.min(Math.max(card.offsetLeft - inset, 0), end)
  })
}

export function getStop(viewport: HTMLElement, index: number) {
  return getStops(viewport)[index]
}

/** The scroll position counted in slides: 1.5 is halfway from the second to the third. */
export function getProgress(viewport: HTMLElement) {
  const stops = getStops(viewport)
  const next = stops.findIndex((stop) => stop > viewport.scrollLeft)
  if (next === -1) return stops.length - 1
  if (next === 0) return 0
  const start = stops[next - 1]
  return next - 1 + (viewport.scrollLeft - start) / (stops[next] - start)
}

/** Dots and captions belong to the scroll position, not to a timer: a finger moves them too. */
export function paintProgress(root: HTMLElement, viewport: HTMLElement) {
  const progress = getProgress(viewport)

  findAll(root, 'highlights-dot').forEach((dot, index) => {
    dot.style.setProperty('--expand', String(Math.max(0, 1 - Math.abs(index - progress))))
  })

  findAll(viewport, 'highlights-card').forEach((card, index) => {
    const caption = card.querySelector<HTMLElement>('[data-slot="highlights-caption"]')
    if (!caption) return
    const offset = progress - index
    caption.style.transform = `translateX(${-offset * CAPTION_DRIFT}px)`
    caption.style.opacity = String(Math.max(0, 1 - Math.abs(offset)) ** 3)
  })
}
