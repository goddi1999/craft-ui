import { BLANK_COLORS, DARK_COLORS, DARK_INK } from './blank-text.constants'
import type { BlankColor } from './blank-text.types'

export type Token = { lead: string; word: string; trail: string }

// leading and trailing punctuation stay outside the blank: "¿Eres" → "¿" + "Eres"
const PARTS = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u

/** Splits at spaces, but not at a no-break space, so `nicht\u00a0wegdrückbare` stays one blank. */
export function tokenize(text: string): Token[] {
  return text
    .split(/[^\S\u00a0]+/)
    .filter(Boolean)
    .map((raw) => {
      const match = PARTS.exec(raw)
      if (!match || !match[2]) return { lead: '', word: raw, trail: '' }
      return { lead: match[1], word: match[2], trail: match[3] }
    })
}

export function isMatch(value: string, answer: string, matchCase: boolean) {
  const typed = value.trim().normalize('NFC')
  const wanted = answer.normalize('NFC')
  return matchCase ? typed === wanted : typed.toLocaleLowerCase() === wanted.toLocaleLowerCase()
}

const isToken = (color: string) => (BLANK_COLORS as readonly string[]).includes(color)

/** A result colour and the text that reads on it: a token becomes its theme colour. */
export function blankColor(color: BlankColor) {
  if (!isToken(color)) return { color, ink: '#fff' }
  return {
    color: `oklch(var(--oklch-${color}))`,
    ink: DARK_COLORS.includes(color) ? '#fff' : DARK_INK,
  }
}
