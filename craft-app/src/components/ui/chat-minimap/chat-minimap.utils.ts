import { STACK_GAP, STACK_OFFSET, STACK_PAD, STACK_TOP } from './chat-minimap.constants'
import type { IndexItem, StackFrame } from './chat-minimap.types'

type Measured = { id: string; text: string; el: HTMLElement }
type Point = { x: number; y: number }

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** A bubble's place relative to the chat; far-off ones are pinned just past the nearest edge. */
function placeInRoot(rect: DOMRect, root: DOMRect, delta = 0): Point {
  return {
    x: rect.left - root.left,
    y: clamp(rect.top - root.top - delta, -rect.height - 8, root.height + 8),
  }
}

/**
 * Measures every question bubble and lays out the stack: a scroll region sitting on the
 * composer, newest question at the bottom, right edges aligned with the transcript's. The region
 * is as tall as the newest `visible` questions (or all the room up to the top of the chat) and
 * scrolls past that. The stack opens scrolled to the bottom, so `from` is measured against that.
 */
export function layoutIndex(
  root: HTMLElement,
  composer: HTMLElement,
  bubbles: Measured[],
  visible?: number,
): { frame: StackFrame; items: IndexItem[] } {
  const r = root.getBoundingClientRect()
  const bottom = composer.getBoundingClientRect().top - r.top - STACK_OFFSET
  const rects = bubbles.map((bubble) => bubble.el.getBoundingClientRect())
  const right = Math.max(...rects.map((rect) => rect.right - r.left))
  const stackHeight = (list: DOMRect[]) =>
    list.reduce((sum, rect) => sum + rect.height, 0) + STACK_GAP * Math.max(0, list.length - 1) + STACK_PAD
  const room = Math.max(0, bottom - STACK_TOP)
  const shown = visible && visible > 0 ? Math.min(room, stackHeight(rects.slice(-Math.floor(visible)))) : room
  const height = Math.round(shown)
  const content = Math.max(height, stackHeight(rects))
  const frame = { top: bottom - height, height, content }
  const scrollTop = content - height

  // stack upward from the bottom of the content, newest first
  let y = content
  const targets = [...rects].reverse().map((rect) => {
    y -= rect.height
    const to = { x: right - rect.width, y }
    y -= STACK_GAP
    return to
  })
  targets.reverse()

  const items = bubbles.map((bubble, index) => {
    const rect = rects[index]
    const from = placeInRoot(rect, r)
    return {
      id: bubble.id,
      text: bubble.text,
      width: rect.width,
      height: rect.height,
      from: { x: from.x, y: from.y - frame.top + scrollTop },
      to: targets[index],
      back: null,
    }
  })
  return { frame, items }
}

/**
 * Where each question will sit once the transcript has scrolled by `delta`, in the stack's
 * content coordinates at its current scroll position.
 */
export function layoutBack(
  root: HTMLElement,
  items: IndexItem[],
  bubbles: Map<string, HTMLElement>,
  delta: number,
  frame: StackFrame,
  stackScrollTop: number,
): IndexItem[] {
  const r = root.getBoundingClientRect()
  return items.map((item) => {
    const el = bubbles.get(item.id)
    if (!el) return { ...item, back: item.from }
    const at = placeInRoot(el.getBoundingClientRect(), r, delta)
    return { ...item, back: { x: at.x, y: at.y - frame.top + stackScrollTop } }
  })
}
