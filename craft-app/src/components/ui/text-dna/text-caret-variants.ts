import { cva } from 'class-variance-authority'

import { ACCENT_BG, ACCENT_INK } from './text-dna.style'

export const textCaretVariants = cva(`relative inline-block h-[1.15em] align-[-0.2em] ${ACCENT_BG}`, {
  variants: {
    shape: {
      bar: 'w-[max(2px,0.07em)]',
      block: 'w-[0.55em]',
      underline: 'h-[max(2px,0.09em)] w-[0.55em]',
    },
  },
  defaultVariants: { shape: 'bar' },
})

export const textCaretTagVariants = cva(
  `absolute left-0 px-[0.45em] py-[0.15em] font-mono text-[max(10px,0.24em)] leading-[1.3] tracking-normal whitespace-nowrap ${ACCENT_BG} ${ACCENT_INK}`,
  {
    variants: { side: { top: 'bottom-full', bottom: 'top-full' } },
    defaultVariants: { side: 'top' },
  },
)
