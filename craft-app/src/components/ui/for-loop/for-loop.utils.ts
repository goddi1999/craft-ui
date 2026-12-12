import type { CSSProperties } from 'react'

import { DARK_ACCENTS, MAX_PLAY_MS } from './for-loop.constants'
import type { ForLoopColor, ForLoopRun } from './for-loop.types'

/**
 * What `for (int i = start; i < end; i++) print(i)` prints. Counted, not stepped, so a huge
 * `end` costs nothing: only the first `max` lines are made.
 */
export function runLoop(start: number, end: number, max: number): ForLoopRun {
  const count = Math.max(0, end - start)
  const shown = Math.min(count, max)
  return {
    start,
    end,
    lines: Array.from({ length: shown }, (_, k) => start + k),
    count,
    capped: count > max,
    stop: Math.max(start, end),
  }
}

/** Ms per printed line: the chosen speed, quicker when the loop is long. */
export const lineDelay = (speed: number, lines: number) =>
  lines > 0 ? Math.min(speed, MAX_PLAY_MS / lines) : speed

/** A whole number from what was typed in a badge, or null. */
export function parseWhole(text: string) {
  const trimmed = text.trim()
  if (!/^-?\d+$/.test(trimmed)) return null
  const value = Number(trimmed)
  return Number.isSafeInteger(value) ? value : null
}

/**
 * The accent as `--loop-accent*` variables: the colour, text on it, a tint for badges, readable
 * text on the tint (mixed toward the page's foreground) and a light version for the dark console.
 */
export function accentVars(color: ForLoopColor) {
  const token = `oklch(var(--oklch-${color}))`
  // black would vanish on the dark card, so it turns near-white there
  const accent = color === 'black' ? `light-dark(${token}, #F2F2F2)` : token
  const dark = DARK_ACCENTS.includes(color)
  return {
    '--loop-accent': accent,
    '--loop-on-accent':
      color === 'black' ? 'light-dark(#FFFFFF, #141414)' : dark ? '#FFFFFF' : '#141414',
    '--loop-accent-tint': `color-mix(in oklch, ${accent} 18%, var(--loop-raised))`,
    '--loop-accent-ink': `color-mix(in oklch, ${accent} 55%, light-dark(#141414, #FFFFFF))`,
    '--loop-accent-console': `color-mix(in oklch, ${accent} 70%, white)`,
  } as CSSProperties
}
