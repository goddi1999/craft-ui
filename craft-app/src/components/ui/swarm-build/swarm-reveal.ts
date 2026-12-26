import { GROW_FROM } from './swarm-build.constants'
import type { Layer, Rect } from './swarm-build.types'

/** Room around the text for descenders and overhanging letters, in px. */
const BLEED = 4

type TypedLine = { top: number; bottom: number; edges: number[] }

export type TypedText = {
  text: string
  /** Shows the first `count` letters and tells where the caret stands inside the element. */
  show: (count: number) => { x: number; y: number; h: number }
}

export function hideLayer({ element }: Layer) {
  element.dataset.swarmState = 'open'
}

export function showLayer({ element }: Layer) {
  element.dataset.swarmState = 'built'
  element.style.removeProperty('clip-path')
  element.style.removeProperty('transform')
  element.style.removeProperty('transform-origin')
}

/** Shows a box at once: a dropped copy already looks finished, so it must not fade in again. */
export function showLayerNow(layer: Layer) {
  layer.element.style.transition = 'none'
  showLayer(layer)
  // Reading the layout makes the browser take the new state before the transition is back.
  void layer.element.offsetWidth
  layer.element.style.removeProperty('transition')
}

/** Hands the element back to the page: without the attribute nothing of the build is left on it. */
export function releaseLayer(layer: Layer) {
  showLayer(layer)
  delete layer.element.dataset.swarmState
}

/** Draws the layer away from its place, or smaller than it will be. */
export function placeLayer({ element, shift, scale }: Layer) {
  element.style.transformOrigin = '0 0'
  element.style.transform = `translate(${shift.x}px, ${shift.y}px) scale(${scale})`
}

/** The box around a layer, where it is right now. */
export const currentRect = ({ rect, shift, scale }: Layer): Rect => ({
  x: rect.x + shift.x,
  y: rect.y + shift.y,
  w: rect.w * scale,
  h: rect.h * scale,
})

export const growsUp = (layer: Layer) => layer.fontSize >= GROW_FROM

/** A text field has no text nodes, so its letters are measured from the font. */
function measureField(field: HTMLInputElement, box: DOMRect): { text: string; lines: TypedLine[] } {
  const text = field.value || field.placeholder
  const style = getComputedStyle(field)
  const pen = document.createElement('canvas').getContext('2d')
  if (pen) pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const start = parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth)
  const edges = [...text].map(
    (_, index) => start + (pen?.measureText(text.slice(0, index + 1)).width ?? 0),
  )
  return { text, lines: [{ top: 0, bottom: box.height, edges }] }
}

function measureLetters(element: HTMLElement, box: DOMRect): { text: string; lines: TypedLine[] } {
  const lines: TypedLine[] = []
  const range = document.createRange()
  const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let text = ''

  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    const letters = node.textContent ?? ''
    for (let index = 0; index < letters.length; index++) {
      range.setStart(node, index)
      range.setEnd(node, index + 1)
      const rects = range.getClientRects()
      const rect = rects[rects.length - 1]
      if (!rect || rect.width === 0) continue

      const top = rect.top - box.top
      let line = lines.at(-1)
      if (!line || top > line.bottom - rect.height / 2) {
        line = { top, bottom: top + rect.height, edges: [] }
        lines.push(line)
      }
      line.edges.push(rect.right - box.left)
      text += letters[index]
    }
  }
  return { text, lines }
}

/**
 * Prepares a text to be typed. The letters stay in the DOM and a clip uncovers them, so React keeps
 * its text nodes and the lines never wrap differently on the way.
 */
export function measureText({ element }: Layer): TypedText {
  const box = element.getBoundingClientRect()
  const { text, lines } =
    element instanceof HTMLInputElement ? measureField(element, box) : measureLetters(element, box)

  return {
    text,
    show(count) {
      let left = count
      let line = lines[0]
      for (const next of lines) {
        line = next
        if (left <= next.edges.length) break
        left -= next.edges.length
      }
      if (!line) return { x: 0, y: 0, h: box.height }

      const x = left > 0 ? line.edges[left - 1] : 0
      const top = line === lines[0] ? -BLEED : line.top
      const right = box.width + BLEED
      const bottom = line.bottom + BLEED
      // Full lines above, then the current line up to the caret.
      element.style.clipPath = `polygon(${-BLEED}px ${-BLEED}px, ${right}px ${-BLEED}px, ${right}px ${top}px, ${x}px ${top}px, ${x}px ${bottom}px, ${-BLEED}px ${bottom}px)`
      return { x, y: line.top, h: line.bottom - line.top }
    },
  }
}
