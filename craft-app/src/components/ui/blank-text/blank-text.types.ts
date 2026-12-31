import type { ComponentProps, ReactNode, Ref } from 'react'

import type { BLANK_COLORS } from './blank-text.constants'

/** A theme colour token by name, or any CSS colour. */
export type BlankColor = (typeof BLANK_COLORS)[number] | (string & {})

/** box: a grey box to type into. underline: a line to write on, like a worksheet, where the word dissolves into noise (Input Dissolution). */
export type BlankVariant = 'box' | 'underline'

/** box: the whole blank jumps or shakes. letters: right, each letter hops in turn; wrong, the blank shakes. The answer stays either way. */
export type BlankResultMotion = 'box' | 'letters'

export type BlankStatus = 'idle' | 'correct' | 'wrong'

export type BlankReason = string | { correct?: string; wrong?: string }

export type BlankCheck = {
  /** Index of the word in the sentence. */
  index: number
  /** The word that was turned into the blank. */
  answer: string
  /** What was typed. */
  value: string
  correct: boolean
}

/** Drive the blank from outside, e.g. from a Check button. */
export type BlankTextHandle = {
  /** Checks what is typed against the hidden word; `null` when there is nothing to check. */
  check: () => BlankCheck | null
  /** Plays a result without checking, e.g. to preview it. */
  show: (status: 'correct' | 'wrong') => void
  /** Empties the blank and puts it back to grey. */
  reset: () => void
}

export type BlankTextProps = Omit<ComponentProps<'p'>, 'children' | 'ref'> & {
  /** The sentence. Punctuation stays outside the blank. */
  text: string
  /** Controlled: index of the word that is the blank, or `null` for none. One at a time. */
  blank?: number | null
  /** The word that starts as the blank. */
  defaultBlank?: number | null
  onBlankChange?: (blank: number | null) => void
  /** Called each time the blank is checked, by Enter or `check()`. */
  onCheck?: (check: BlankCheck) => void
  /** Tap a word to make it the blank; tap another to move it; tap the empty blank again to bring the word back. @default true */
  selectable?: boolean
  /** Compare case too. Accents always count. @default false */
  matchCase?: boolean
  /** Decides what counts as right instead, e.g. to allow typos or other spellings. Gets the typed text and the hidden word. */
  isCorrect?: (value: string, answer: string) => boolean
  /** How the blank looks: a grey box, or a line to write on. @default 'box' */
  variant?: BlankVariant
  /** Faint text in the empty blank, which is then as wide as this text. @default '' */
  placeholder?: string
  /** How a result moves: the blank as one piece, or letter by letter. @default 'box' */
  resultMotion?: BlankResultMotion
  /** Called on Enter after a check when nothing new was typed, e.g. to move on. */
  onContinue?: () => void
  /** Colour when right: a token (`'green'`, `'blue'`, …) or any CSS colour. Fills the box, or tints the line and text. @default green, `#128238` light / `#34A85F` dark */
  correctColor?: BlankColor
  /** Colour when wrong, the same way. @default deep red, `#A50B0B` light / `#D9473F` dark */
  wrongColor?: BlankColor
  /** Colour of the caret, and of selected text in the blank: a token (`'blue'`, `'pink'`, …) or any CSS colour. A block caret on the underline, a thin one in the box. @default blue, `#0A66E8` light / `#3B8CFF` dark */
  caretColor?: BlankColor
  /** Set every word but the blank in the palette's grey, so the blank stands out. @default false */
  muted?: boolean
  /**
   * Why the answer is what it is, typed out in a tooltip when the pointer rests on the blank.
   * A string shows any time; `{ correct, wrong }` shows the one matching the last check. A
   * function gets the hidden word, so each word can have its own reason.
   */
  reason?: BlankReason | ((answer: string) => BlankReason | undefined)
  /** Ms the pointer rests on the blank before the reason opens. @default 700 */
  reasonDelay?: number
  /** Wraps each word, and the blank, with its punctuation, e.g. to let them arrive one by one. */
  renderWord?: (word: ReactNode, index: number) => ReactNode
  ref?: Ref<BlankTextHandle>
}
