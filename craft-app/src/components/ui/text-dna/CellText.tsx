import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import { useMemo, useRef } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT_BG, accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { easeOut, isSpace, setStyle, setVisible, toLetters } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

const cellTextVariants = cva('inline-flex max-w-full pt-px pl-px', {
  variants: { direction: { row: 'flex-row flex-wrap', column: 'flex-col' } },
  defaultVariants: { direction: 'row' },
})

export type CellTextProps = TextBlockProps &
  VariantProps<typeof cellTextVariants> & {
    children: string
    /** Seconds the ink stays in one cell. */
    pace?: number
    /** The lines of the paper. */
    grid?: boolean
  }

/** Manuscript paper: a block of ink fills cell after cell, and each leaves its letter behind. */
export function CellText({
  children,
  direction = 'row',
  pace = 0.13,
  grid = true,
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: CellTextProps) {
  const letters = useMemo(() => toLetters(children), [children])
  const cells = useRef<HTMLSpanElement>(null)
  const axis = direction === 'column' ? 'Y' : 'X'

  const root = useTextMotion({
    // the last block still has to leave
    duration: (letters.length + 0.6) * pace,
    play, loop, speed, delay, progress,
    draw: (time) => {
      letters.forEach((_, i) => {
        const [letter, ink] = Array.from(cells.current?.children[i]?.children ?? [])
        const share = time / pace - i
        const filled = easeOut(share / 0.6)
        // it leaves on the side where the next cell fills
        const left = easeOut((share - 1) / 0.6)
        setVisible(letter, share >= 0.6)
        setStyle(ink, 'transform', left > 0 ? `translate${axis}(${left * 100}%) scale${axis}(${1 - left})` : `scale${axis}(${filled})`)
      })
    },
  })

  return (
    <span ref={root} data-slot="cell-text" className={cn('inline-block max-w-full', className)} style={accentStyle(accent, style)} {...props}>
      <span className="sr-only">{children}</span>
      <span ref={cells} aria-hidden className={cellTextVariants({ direction })}>
        {letters.map((letter, i) => (
          <span
            key={i}
            className={cn(
              'relative grid size-[1.5em] place-items-center leading-none',
              // neighbours share one line
              grid && '-mt-px -ml-px border border-current/25',
            )}
          >
            <span>{isSpace(letter) ? ' ' : letter}</span>
            <span className={cn('absolute inset-0', direction === 'column' ? 'origin-top' : 'origin-left', ACCENT_BG)} />
          </span>
        ))}
      </span>
    </span>
  )
}
