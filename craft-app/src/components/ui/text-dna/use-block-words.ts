import type { RefObject } from 'react'

import type { TextMotionProps } from './text-dna.types'
import { easeOut, setStyle } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

/** What `BlockWord` puts into the page, for the clock to move. */
export const BLOCK_WORD = 'block-word'

export type BlockWordsOptions = TextMotionProps & {
  /** How many `BlockWord`s there are. */
  count: number
  /** Seconds from one word to the next. */
  pace?: number
  /** The caret stays behind the last word. */
  isCaretLeft?: boolean
}

/** Lays a solid block for each `BlockWord` inside the returned ref, then draws it back. */
export function useBlockWords<E extends HTMLElement = HTMLSpanElement>({
  count,
  pace = 0.125,
  isCaretLeft = true,
  ...motion
}: BlockWordsOptions) {
  const root: RefObject<E | null> = useTextMotion<E>({
    ...motion,
    duration: count * pace,
    draw: (time) =>
      root.current?.querySelectorAll(`[data-slot=${BLOCK_WORD}]`).forEach((word, i) => {
        const [content, block, caret] = Array.from(word.children)
        const share = time / pace - i
        const opened = easeOut(share / 0.3)
        const closed = easeOut((share - 0.5) / 0.4)
        const hasCaret = i === count - 1 ? isCaretLeft || share < 1 : share < 1
        // not `visibility`: a field inside a word has to keep its focus
        setStyle(content, 'opacity', share >= 0.5 ? '1' : '0')
        setStyle(
          block,
          'transform',
          closed > 0 ? `translateX(${closed * 100}%) scaleX(${1 - closed})` : `scaleX(${opened})`,
        )
        setStyle(caret, 'opacity', share >= 0 && hasCaret ? '1' : '0')
      }),
  })
  return root
}
