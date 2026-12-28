import type { ComponentProps } from 'react'

export type SwipeBackspaceProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** Name of the text field, for screen readers. @default 'Message' */
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The send button. Left out, there is none. */
  onSend?: (value: string) => void
  placeholder?: string
  /** How long the key is held before it turns into a handle, in ms. @default 380 */
  holdDelay?: number
  /** Px of travel for each word. Less when the text has more words than fit. @default 56 */
  wordDistance?: number
}

export type KeyLayout = 'letters' | 'symbols'
