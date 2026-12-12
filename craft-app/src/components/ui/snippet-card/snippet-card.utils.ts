import { PHASES, REDUCED_MS, SNIPPET_COLORS } from './snippet-card.constants'
import type { SnippetColor, SnippetLineRange } from './snippet-card.types'

/** Tabs become two spaces and trailing blank lines go, so rows and columns are predictable. */
export function normalizeCode(code: string) {
  return code.replace(/\t/g, '  ').replace(/\s+$/, '')
}

export function countLines(code: string) {
  return code.length === 0 ? 1 : code.split('\n').length
}

export function longestLine(code: string) {
  return code.split('\n').reduce((max, line) => Math.max(max, line.length), 0)
}

/** Expands `[3, [5, 7]]` into a set of 1-based line numbers. */
export function toLineSet(ranges: readonly SnippetLineRange[] | undefined) {
  const lines = new Set<number>()
  for (const range of ranges ?? []) {
    if (typeof range === 'number') {
      lines.add(range)
      continue
    }
    const [from, to] = range[0] <= range[1] ? range : [range[1], range[0]]
    for (let line = from; line <= to; line++) lines.add(line)
  }
  return lines
}

/** Contiguous runs of highlighted lines, each one band: `[{ start: 3, length: 2 }]`. */
export function toBands(lines: Set<number>) {
  const sorted = [...lines].sort((a, b) => a - b)
  const bands: { start: number; length: number }[] = []
  for (const line of sorted) {
    const last = bands[bands.length - 1]
    if (last && last.start + last.length === line) last.length++
    else bands.push({ start: line, length: 1 })
  }
  return bands
}

export function withAlpha(hex: string, alpha: number) {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? [...value].map((c) => c + c).join('') : value.slice(0, 6)
  const n = Number.parseInt(full, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

export function paletteHex(color: SnippetColor) {
  return SNIPPET_COLORS[color]
}

/** Four soft layers that grow with `size`, tinted with `color`: close contact to far ambient. */
export function layeredShadow(size: number, color: string) {
  if (size <= 0) return 'none'
  const s = size
  return [
    `0 1px 2px ${withAlpha(color, 0.08)}`,
    `0 ${Math.round(s * 0.17)}px ${Math.round(s * 0.33)}px ${withAlpha(color, 0.1)}`,
    `0 ${Math.round(s * 0.5)}px ${s}px ${withAlpha(color, 0.14)}`,
    `0 ${s}px ${s * 2}px ${withAlpha(color, 0.16)}`,
  ].join(', ')
}

/** Phase timings in seconds for a given morph length; reduced motion collapses them. */
export function phaseTimings(duration: number, reduced: boolean) {
  const sec = Math.max(0, duration) / 1000
  const at = (key: keyof typeof PHASES) => ({
    delay: PHASES[key].delay * sec,
    duration: PHASES[key].duration * sec,
  })
  if (reduced) {
    const fade = { delay: 0, duration: REDUCED_MS / 1000 }
    return {
      move: { delay: 0, duration: 0 },
      mute: fade,
      leave: fade,
      enter: fade,
      captionOut: { delay: 0, duration: REDUCED_MS / 2000 },
      captionIn: { delay: REDUCED_MS / 2000, duration: REDUCED_MS / 1000 },
      highlight: fade,
      highlightAfterMorph: fade,
    }
  }
  return {
    move: at('move'),
    mute: at('mute'),
    leave: at('leave'),
    enter: at('enter'),
    captionOut: at('captionOut'),
    captionIn: at('captionIn'),
    highlight: at('highlight'),
    highlightAfterMorph: at('highlightAfterMorph'),
  }
}

export type PhaseTimings = ReturnType<typeof phaseTimings>

export function clampStep(step: number, count: number) {
  if (count <= 0) return 0
  return Math.min(Math.max(0, Math.round(step)), count - 1)
}

/** Ranges as people type them: `2-4, 7`. */
export function formatRanges(ranges: readonly SnippetLineRange[] | undefined) {
  return (ranges ?? [])
    .map((range) => (typeof range === 'number' ? String(range) : `${range[0]}-${range[1]}`))
    .join(', ')
}

/** `2-4, 7` back to ranges; null when a part is not a line or a range. Empty means none. */
export function parseRanges(text: string): SnippetLineRange[] | null {
  const parts = text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  const ranges: SnippetLineRange[] = []
  for (const part of parts) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part)
    if (!match) return null
    const from = Number(match[1])
    const to = match[2] === undefined ? null : Number(match[2])
    if (from < 1 || (to !== null && to < from)) return null
    ranges.push(to === null ? from : [from, to])
  }
  return ranges
}
