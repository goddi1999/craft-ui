import type { GazePoint } from '@/components/ui/buddy-avatar'

let ruler: CanvasRenderingContext2D | null | undefined

/**
 * Where the text in a field ends, in the window. The caret itself cannot be read from an email
 * field, and most people type at the end.
 */
export function endOfText(field: HTMLInputElement): GazePoint {
  const box = field.getBoundingClientRect()
  const { font, paddingLeft, paddingRight } = getComputedStyle(field)
  ruler ??= document.createElement('canvas').getContext('2d')
  if (ruler) ruler.font = font
  const start = parseFloat(paddingLeft)
  const width = ruler?.measureText(field.value).width ?? 0
  return {
    x: box.left + Math.min(start + width, box.width - parseFloat(paddingRight)),
    y: box.top + box.height / 2,
  }
}

/** A place on the far side of `from`, seen from the middle of the card. */
export const awayFrom = (card: DOMRect, x: number, y: number): GazePoint => ({
  x: card.left + card.width * (0.5 + ((x - 50) / 100) * 6),
  y: card.top + card.height * (0.5 + ((y - 50) / 100) * 6),
})
