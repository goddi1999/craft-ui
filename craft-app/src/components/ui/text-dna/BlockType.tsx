import { useMemo, useRef } from 'react'

import { TextCaret } from './TextCaret'
import { ACCENT_COLOR, accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { easeOut, isSpace, setStyle, setVisible, toWords } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

export type BlockTypeProps = TextBlockProps & {
  children: string
  /** Seconds from one word to the next. */
  pace?: number
  /** `ink` lays blocks in the colour of the text, `accent` in the accent. */
  tone?: 'ink' | 'accent'
  /** Places of the words that are written in the accent, from 0. */
  highlight?: readonly number[]
  caret?: boolean
}

/** Writes word by word: a solid block lands first, then draws back and leaves the word. */
export function BlockType({
  children,
  pace = 0.125,
  tone = 'ink',
  highlight = [],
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
}: BlockTypeProps) {
  const pieces = useMemo(() => {
    let count = 0
    return toWords(children).map((text) => ({ text, word: isSpace(text) ? -1 : count++ }))
  }, [children])
  const count = pieces.filter(({ word }) => word >= 0).length
  const words = useRef<(HTMLSpanElement | null)[]>([])

  const root = useTextMotion({
    duration: count * pace,
    play, loop, speed, delay, progress,
    draw: (time) => {
      for (let i = 0; i < count; i++) {
        const [text, block, mark] = Array.from(words.current[i]?.children ?? [])
        const share = time / pace - i
        const opened = easeOut(share / 0.3)
        const closed = easeOut((share - 0.5) / 0.4)
        setVisible(text, share >= 0.5)
        setStyle(block, 'transform', closed > 0 ? `translateX(${closed * 100}%) scaleX(${1 - closed})` : `scaleX(${opened})`)
        setVisible(mark, share >= 0 && (share < 1 || i === count - 1))
      }
    },
  })

  return (
    <span ref={root} data-slot="block-type" className={className} style={accentStyle(accent, style)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {pieces.map(({ text, word }, i) => {
          if (word < 0) return ' '
          const isAccent = tone === 'accent' || highlight.includes(word)
          return (
            <span key={i} ref={(element) => void (words.current[word] = element)} className="relative inline-block">
              <span style={{ color: highlight.includes(word) ? ACCENT_COLOR : undefined }}>{text}</span>
              <span
                className="absolute inset-x-0 inset-y-[0.08em] origin-left bg-current"
                style={{ backgroundColor: isAccent ? ACCENT_COLOR : undefined }}
              />
              <span className="absolute left-full">{caret && <TextCaret />}</span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
