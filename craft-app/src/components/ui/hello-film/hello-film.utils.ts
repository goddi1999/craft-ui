import { between, easeInOut, easeOut, lerp, MONO_GLYPHS, round } from '@/components/ui/text-dna'
import { mixColors, mixUntilReadable, PALETTE, type PaletteColor } from '@/lib/colors'

import { INKS } from './hello-film.constants'
import type { Edges } from './hello-film.types'

export { between, easeInOut, easeOut, lerp, round }

/** The accent on black, lifted until it reads, and as a thin line on paper. */
export function accentsOf(color: PaletteColor) {
  const accent = mixUntilReadable(PALETTE[color], '#ffffff', INKS.black, 5)
  return { accent, accentLine: mixColors(accent, INKS.paper, 0.6) }
}

/** Writes an attribute only if it changed, so what stands still costs nothing. */
export function write(
  element: Element | null | undefined,
  values: Record<string, string | number>,
) {
  if (!element) return
  for (const [name, value] of Object.entries(values)) {
    const next = String(typeof value === 'number' ? round(value) : value)
    if (element.getAttribute(name) !== next) element.setAttribute(name, next)
  }
}

export const move = (x: number, y: number, scaleX = 1, scaleY = scaleX, turn = 0) =>
  `translate(${round(x)} ${round(y)})${turn ? ` rotate(${round(turn)})` : ''}` +
  (scaleX === 1 && scaleY === 1 ? '' : ` scale(${scaleX.toFixed(4)} ${scaleY.toFixed(4)})`)

export function writeEdges(rect: Element | null, [left, top, right, bottom]: Edges) {
  write(rect, {
    x: left,
    y: top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  })
}

/** A colour that runs through key colours. */
export function colorAt(
  frame: number,
  stops: readonly (readonly [frame: number, color: string])[],
) {
  const next = stops.findIndex(([at]) => at > frame)
  if (next === 0) return stops[0][1]
  if (next < 0) return stops[stops.length - 1][1]
  const [[from, a], [to, b]] = [stops[next - 1], stops[next]]
  return mixColors(a, b, (frame - from) / (to - from))
}

const PAIR = /(-?[\d.]+) (-?[\d.]+)/g

/** Moves and scales a path whose numbers all come in x y pairs. */
export const placePath = (path: string, x: number, y: number, scale: number) =>
  path.replace(
    PAIR,
    (_, px, py) => `${round(x + Number(px) * scale)} ${round(y + Number(py) * scale)}`,
  )

type TypeOptions = { size: number; x?: number; y?: number; align?: 'start' | 'middle' | 'end' }

/** A line of code as one vector path. */
export function monoPath(text: string, { size, x = 0, y = 0, align = 'start' }: TypeOptions) {
  const advance = size * 0.6
  const start = x - (align === 'end' ? 1 : align === 'middle' ? 0.5 : 0) * text.length * advance
  return Array.from(text, (letter, i) =>
    placePath(MONO_GLYPHS[letter] ?? '', start + i * advance, y, size / 1000),
  ).join('')
}

export const boxPath = ([left, top, right, bottom]: Edges) =>
  `M${left} ${top}L${right} ${top}L${right} ${bottom}L${left} ${bottom}Z`
