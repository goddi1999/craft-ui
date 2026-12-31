import { useMemo, useRef } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT_BG, accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { easeOut, setStyle, toPieces, toWords } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

export type HangingTextProps = TextBlockProps & {
  children: string
  /** How far down the letters the edge runs: 0 is the top of the line, 1 the bottom. */
  edge?: number
  /** What falls as one piece. Scripts that join their letters always fall by the word. */
  by?: 'letter' | 'word'
  /** Seconds from one piece to the next. */
  stagger?: number
}

const [FALL, PUSH_AT, PUSH] = [0.42, 0.16, 0.3]

/**
 * Text drops out of an edge and hangs from it. Above the edge it has the colour of the text, below it
 * stands light on dark. `--text-paper` is the light, the page background unless you set it.
 */
export function HangingText({
  children,
  edge = 0.36,
  by = 'letter',
  stagger = 0.045,
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: HangingTextProps) {
  const pieces = useMemo(
    () => (by === 'word' ? toWords(children) : toPieces(children)),
    [children, by],
  )
  const above = useRef<HTMLSpanElement>(null)
  const below = useRef<HTMLSpanElement>(null)
  const line = useRef<HTMLSpanElement>(null)
  const cut = `${edge * 100}%`

  const root = useTextMotion({
    duration: (pieces.length - 1) * stagger + PUSH_AT + PUSH + 0.1,
    play, loop, speed, delay, progress,
    draw: (time) => {
      setStyle(line.current, 'transform', `scaleX(${easeOut(time / 0.3)})`)
      pieces.forEach((_, i) => {
        const since = time - 0.1 - i * stagger
        setStyle(below.current?.children[i], 'transform', `translateY(${(easeOut(since / FALL) - 1) * 105}%)`)
        // what stands above pushes through a little later
        setStyle(above.current?.children[i], 'transform', `translateY(${(1 - easeOut((since - PUSH_AT) / PUSH)) * edge * 110}%)`)
      })
    },
  })

  const row = pieces.map((piece, i) => (
    <span key={i} className="inline-block whitespace-pre">
      {piece}
    </span>
  ))

  return (
    <span
      ref={root}
      data-slot="hanging-text"
      className={cn('relative inline-block whitespace-nowrap', className)}
      style={accentStyle(accent, style)}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden className="absolute inset-x-0 bottom-0 bg-current" style={{ top: cut }} />
      <span ref={above} aria-hidden className="relative block px-[0.25em]" style={{ clipPath: `inset(-20% 0 ${100 - edge * 100}% 0)` }}>
        {row}
      </span>
      <span
        ref={below}
        aria-hidden
        className="absolute inset-0 px-[0.25em] text-[var(--text-paper,var(--background))]"
        style={{ clipPath: `inset(${cut} 0 0 0)` }}
      >
        {row}
      </span>
      <span ref={line} aria-hidden className={cn('absolute inset-x-0 h-[max(2px,0.05em)] origin-left', ACCENT_BG)} style={{ top: cut }} />
    </span>
  )
}
