import { TERMINAL_BORDERS, TERMINAL_TONES } from './terminal.constants'
import type { TerminalBorder, TerminalTone } from './terminal.types'

export const toneColor = (tone: TerminalTone) => TERMINAL_TONES[tone]

/** One horizontal rule through every column, e.g. `├──────┼────┤`. */
export function rule(
  widths: readonly number[],
  border: TerminalBorder,
  row: 'top' | 'mid' | 'bottom',
) {
  const b = TERMINAL_BORDERS[border]
  const [left, join, right] =
    row === 'top' ? [b.tl, b.t, b.tr] : row === 'mid' ? [b.l, b.x, b.r] : [b.bl, b.b, b.br]
  return left + widths.map((width) => b.h.repeat(width + 2)).join(join) + right
}

/** Words to lines of at most `width` columns; a word longer than that gets its own line. */
export function wrapText(text: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && line.length + 1 + word.length > width) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}

/** Text in a box of `width` columns, inner padding of one column on each side. */
export function frame(lines: readonly string[], width: number, border: TerminalBorder) {
  const b = TERMINAL_BORDERS[border]
  const inner = width - 4
  return {
    top: b.tl + b.h.repeat(inner + 2) + b.tr,
    bottom: b.bl + b.h.repeat(inner + 2) + b.br,
    side: b.v,
    rows: lines.map((line) => line.padEnd(inner)),
  }
}

/** How many of `width` cells a value fills, at least one for anything above zero. */
export function filledCells(value: number, max: number, width: number) {
  if (max <= 0 || value <= 0) return 0
  return Math.max(1, Math.round((Math.min(value, max) / max) * width))
}
