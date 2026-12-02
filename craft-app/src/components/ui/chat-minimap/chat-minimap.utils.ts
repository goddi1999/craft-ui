import { STACK_GAP, STACK_OFFSET } from './chat-minimap.constants'
import type { IndexItem } from './chat-minimap.types'

type Measured = { id: string; text: string; el: HTMLElement }

/**
 * Measures every question bubble against the root and lays out the stack above the composer,
 * newest question nearest the composer, right edges aligned with the transcript's.
 */
export function layoutIndex(root: HTMLElement, composer: HTMLElement, bubbles: Measured[]): IndexItem[] {
  const r = root.getBoundingClientRect()
  const composerTop = composer.getBoundingClientRect().top - r.top
  const rects = bubbles.map((bubble) => bubble.el.getBoundingClientRect())
  const right = Math.max(...rects.map((rect) => rect.right - r.left))

  let y = composerTop - STACK_OFFSET
  const targets = rects
    .map((rect) => rect)
    .reverse()
    .map((rect) => {
      y -= rect.height
      const to = { x: right - rect.width, y }
      y -= STACK_GAP
      return to
    })
    .reverse()

  return bubbles.map((bubble, index) => {
    const rect = rects[index]
    return {
      id: bubble.id,
      text: bubble.text,
      width: rect.width,
      height: rect.height,
      // questions far off screen enter from the nearest edge instead of from miles away
      from: { x: rect.left - r.left, y: clamp(rect.top - r.top, -rect.height - 8, r.height + 8) },
      to: targets[index],
      back: null,
    }
  })
}

/** Where each question will sit once the transcript has scrolled by `delta`. */
export function layoutBack(root: HTMLElement, items: IndexItem[], bubbles: Map<string, HTMLElement>, delta: number) {
  const r = root.getBoundingClientRect()
  return items.map((item) => {
    const rect = bubbles.get(item.id)?.getBoundingClientRect()
    if (!rect) return { ...item, back: item.from }
    return {
      ...item,
      back: {
        x: rect.left - r.left,
        y: clamp(rect.top - r.top - delta, -rect.height - 8, r.height + 8),
      },
    }
  })
}

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
