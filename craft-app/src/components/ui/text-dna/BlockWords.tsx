import type { ComponentProps, ReactNode } from 'react'

import { ACCENT_COLOR, accentStyle } from './text-dna.style'
import type { TextAccentProps } from './text-dna.types'
import { TextCaret } from './TextCaret'
import { BLOCK_WORD, useBlockWords, type BlockWordsOptions } from './use-block-words'

export type BlockWordProps = {
  children: ReactNode
  /** The block in the accent instead of the colour of the text. */
  isAccent?: boolean
  caret?: boolean
}

/** One word, or anything else that stands in a line, under a block. */
export function BlockWord({ children, isAccent = false, caret = true }: BlockWordProps) {
  return (
    <span data-slot={BLOCK_WORD} className="relative inline-block max-w-full">
      <span>{children}</span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 inset-y-[0.08em] origin-left bg-current"
        style={{ backgroundColor: isAccent ? ACCENT_COLOR : undefined }}
      />
      <span aria-hidden className="pointer-events-none absolute left-full">
        {caret && <TextCaret />}
      </span>
    </span>
  )
}

export type BlockWordsProps = Omit<ComponentProps<'div'>, 'ref'> &
  TextAccentProps &
  BlockWordsOptions

/**
 * `BlockType` for a line that is more than text, for example a sentence with a field in it. Put
 * each word into a `BlockWord`.
 */
export function BlockWords({
  count,
  pace,
  isCaretLeft,
  play,
  loop,
  speed,
  delay,
  progress,
  accent,
  style,
  ...props
}: BlockWordsProps) {
  const root = useBlockWords<HTMLDivElement>({
    count,
    pace,
    isCaretLeft,
    play,
    loop,
    speed,
    delay,
    progress,
  })
  return <div ref={root} data-slot="block-words" style={accentStyle(accent, style)} {...props} />
}
