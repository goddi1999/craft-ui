import { useMemo, useRef } from 'react'

import { TextCaret } from './TextCaret'
import { accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { easeOut, setStyle, toLetters } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

export type SelectTextProps = TextBlockProps & {
  children: string
  /** The part that is selected. Without it, the last word. */
  target?: string
  /** What happens to the selection: it stays, goes, or makes room for `replacement`. */
  action?: 'select' | 'delete' | 'replace'
  replacement?: string
  caret?: boolean
}

/** Seconds: the selection runs back, stands, and then goes letter by letter. */
const [WAIT, SWEEP, STAND, ERASE, WRITE] = [0.35, 0.22, 0.3, 0.022, 0.045]

/** Selects a part of a text as a hand would, from its end, then deletes or replaces it. */
export function SelectText({
  children,
  target,
  action = 'select',
  replacement = '',
  caret = true,
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: SelectTextProps) {
  const { before, picked, after, written } = useMemo(() => {
    const part = target ?? children.trimEnd().split(/\s+/).at(-1) ?? ''
    const at = part ? children.lastIndexOf(part) : -1
    // a target that is not in the text selects nothing
    const [from, to] = at < 0 ? [children.length, children.length] : [at, at + part.length]
    return {
      before: children.slice(0, from),
      picked: toLetters(children.slice(from, to)),
      after: children.slice(to),
      written: action === 'replace' ? toLetters(replacement) : [],
    }
  }, [children, target, action, replacement])

  const letters = useRef<HTMLSpanElement>(null)
  const typed = useRef<HTMLSpanElement>(null)
  const isKept = action === 'select'
  const eraseAt = WAIT + SWEEP + STAND
  const writeAt = eraseAt + picked.length * ERASE

  const root = useTextMotion({
    duration: isKept ? WAIT + SWEEP : writeAt + written.length * WRITE,
    play, loop, speed, delay, progress,
    draw: (time) => {
      const selected = Math.round(easeOut((time - WAIT) / SWEEP) * picked.length)
      const erased = isKept ? 0 : Math.floor((time - eraseAt) / ERASE + 1e-6)
      Array.from(letters.current?.children ?? []).forEach((letter, i) => {
        const fromEnd = picked.length - i
        letter.toggleAttribute('data-selected', fromEnd <= selected)
        setStyle(letter, 'display', fromEnd <= erased ? 'none' : 'inline')
      })
      Array.from(typed.current?.children ?? []).forEach((letter, i) => {
        setStyle(letter, 'display', time - writeAt >= (i + 1) * WRITE - 1e-6 ? 'inline' : 'none')
      })
    },
  })

  const result = isKept ? children : `${before}${written.join('')}${after}`
  return (
    <span ref={root} data-slot="select-text" className={className} style={accentStyle(accent, style)} {...props}>
      <span className="sr-only">{result}</span>
      <span aria-hidden className="whitespace-pre-wrap">
        {before}
        <span ref={letters}>
          {picked.map((letter, i) => (
            <span
              key={i}
              className="data-selected:bg-[var(--text-accent,var(--primary))] data-selected:text-[var(--text-on-accent,var(--primary-foreground))]"
            >
              {letter}
            </span>
          ))}
        </span>
        <span ref={typed}>
          {written.map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </span>
        {caret && !isKept && <TextCaret className="-mr-[max(2px,0.07em)]" />}
        {after}
      </span>
    </span>
  )
}
