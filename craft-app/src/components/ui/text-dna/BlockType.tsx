import { useMemo } from 'react'

import { BlockWord } from './BlockWords'
import { ACCENT_COLOR, accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { isSpace, toWords } from './text-dna.utils'
import { useBlockWords } from './use-block-words'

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
  pace,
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
  const root = useBlockWords({ count, pace, play, loop, speed, delay, progress })

  return (
    <span ref={root} data-slot="block-type" className={className} style={accentStyle(accent, style)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {pieces.map(({ text, word }, i) => {
          if (word < 0) return ' '
          const isMarked = highlight.includes(word)
          return (
            <BlockWord key={i} caret={caret} isAccent={tone === 'accent' || isMarked}>
              {isMarked ? <span style={{ color: ACCENT_COLOR }}>{text}</span> : text}
            </BlockWord>
          )
        })}
      </span>
    </span>
  )
}
