import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import { useMemo, useRef } from 'react'

import { accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { setVisible, toPieces } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

const letterVariants = cva('relative inline-block', {
  variants: {
    // a code needs room for two digits, even on an i
    box: { empty: '', code: 'min-w-[0.5em] text-center' },
  },
  defaultVariants: { box: 'empty' },
})

export type TofuTextProps = TextBlockProps &
  VariantProps<typeof letterVariants> & {
    children: string
    /** `break` turns letters into boxes, `restore` brings them back. */
    direction?: 'break' | 'restore'
    /** Seconds from one letter to the next. */
    stagger?: number
    order?: 'start' | 'end' | 'random'
  }

/** Punctuation and spaces stay: every font has them. */
const canBreak = (letter: string) => /[\p{L}\p{N}]/u.test(letter)
const codeOf = (letter: string) => (letter.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')
/** The same scattered order every time. */
const scatter = (i: number) => (Math.sin((i + 1) * 12.9898) * 43758.5453) % 1

/** Letters a font does not have become boxes, one after the other, empty or with their Unicode. */
export function TofuText({
  children,
  box = 'empty',
  direction = 'break',
  stagger = 0.045,
  order = 'start',
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: TofuTextProps) {
  const letters = useMemo(() => {
    const all = toPieces(children)
    const places = all.map((_, i) => i).filter((i) => canBreak(all[i]))
    if (order === 'end') places.reverse()
    if (order === 'random') places.sort((a, b) => scatter(a) - scatter(b))
    return all.map((letter, i) => ({ letter, turn: places.indexOf(i) }))
  }, [children, order])
  const turns = letters.filter(({ turn }) => turn >= 0).length
  const elements = useRef<(HTMLSpanElement | null)[]>([])

  const root = useTextMotion({
    duration: turns * stagger + 0.3,
    play, loop, speed, delay, progress,
    draw: (time) => {
      letters.forEach(({ turn }, i) => {
        if (turn < 0) return
        const isBox = time - 0.3 >= turn * stagger === (direction === 'break')
        const [letter, outline] = Array.from(elements.current[i]?.children ?? [])
        setVisible(letter, !isBox)
        setVisible(outline, isBox)
      })
    },
  })

  return (
    <span ref={root} data-slot="tofu-text" className={className} style={accentStyle(accent, style)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden className="whitespace-pre-wrap">
        {letters.map(({ letter, turn }, i) =>
          turn < 0 ? (
            letter
          ) : (
            <span key={i} ref={(element) => void (elements.current[i] = element)} className={letterVariants({ box })}>
              <span>{letter}</span>
              <span className="absolute inset-x-[0.05em] top-1/2 grid h-[0.78em] -translate-y-1/2 place-items-center border-[max(1px,0.03em)] border-current">
                {box === 'code' && (
                  <span className="font-mono text-[0.25em] leading-[1.15] tracking-normal">
                    {codeOf(letter).slice(0, -2)}
                    <br />
                    {codeOf(letter).slice(-2)}
                  </span>
                )}
              </span>
            </span>
          ),
        )}
      </span>
    </span>
  )
}
