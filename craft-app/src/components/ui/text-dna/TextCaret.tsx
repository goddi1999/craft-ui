import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { textCaretTagVariants, textCaretVariants } from './text-caret-variants'
import { accentStyle } from './text-dna.style'
import type { TextAccentProps } from './text-dna.types'

import './text-dna.css'

export type TextCaretProps = Omit<ComponentProps<'span'>, 'children'> &
  TextAccentProps &
  VariantProps<typeof textCaretVariants> & {
    /** A small flag on the caret, for example a language or a name. */
    tag?: string
    tagSide?: 'top' | 'bottom'
    blink?: boolean
  }

/** A caret that stands in any line of text and grows with it. */
export function TextCaret({ shape, tag, tagSide, blink = false, accent, className, style, ...props }: TextCaretProps) {
  return (
    <span
      aria-hidden
      data-slot="text-caret"
      data-blink={blink}
      className={cn(textCaretVariants({ shape }), className)}
      style={accentStyle(accent, style)}
      {...props}
    >
      {tag && <span className={textCaretTagVariants({ side: tagSide })}>{tag}</span>}
    </span>
  )
}
