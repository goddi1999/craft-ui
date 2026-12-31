import { useMemo, useRef } from 'react'

import { cn } from '@/lib/utils'

import { MONO_GLYPHS, SANS_GLYPHS } from './glyphs'
import { morphPath, toOutline, type Outline } from './morph'
import { accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { easeInOut, setStyle, toLetters } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

export type MorphTextProps = TextBlockProps & {
  from: string
  /** Without it the letters bend into empty boxes. */
  to?: string
  /** The outlines come with the block: JetBrains Mono or Inter Medium. */
  face?: 'mono' | 'sans'
  align?: 'start' | 'middle' | 'end'
  /** Seconds one letter takes. */
  length?: number
  /** Seconds from one letter to the next. */
  stagger?: number
  /** Where it begins. */
  origin?: 'start' | 'end'
}

/** In 1000 units per em: how far the line reaches above and below the baseline. */
const [ASCENT, DESCENT] = [960, 260]
const BOX = 'M50 -740L550 -740L550 20L50 20ZM76 -714L76 -6L524 -6L524 -714Z'
const BOX_WIDTH = 600

const glyphOf = (letter: string, face: 'mono' | 'sans') => {
  if (letter === ' ') return { path: '', width: face === 'mono' ? 600 : 280 }
  if (face === 'mono') return { path: MONO_GLYPHS[letter] ?? BOX, width: 600 }
  // what the font does not have is a box, as everywhere else
  return SANS_GLYPHS[letter] ?? { path: BOX, width: BOX_WIDTH }
}

type Shape = { path: string; x: number; width: number }
const layOut = (glyphs: { path: string; width: number }[]) => {
  let x = 0
  const shapes = glyphs.map(({ path, width }): Shape => {
    x += width
    return { path, width, x: x - width }
  })
  return { shapes, width: x }
}

/** Seconds the result stands before a loop goes back. */
const STAND = 0.9

/** Outlines are worked out once per shape. */
const outlines = new Map<string, Outline>()
const outlineOf = (path: string) => {
  const known = outlines.get(path)
  if (known) return known
  const outline = toOutline(path)
  outlines.set(path, outline)
  return outline
}

/** One word bends into another. The outlines of the letters really move, nothing is cross-faded. */
export function MorphText({
  from,
  to,
  face = 'mono',
  align = 'middle',
  length = 0.4,
  stagger = 0.035,
  origin = 'end',
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: MorphTextProps) {
  const { pairs, width } = useMemo(() => {
    const start = layOut(toLetters(from).map((letter) => glyphOf(letter, face)))
    const end = layOut(
      to === undefined
        ? start.shapes.map(({ path, width }) => (path ? { path: BOX, width: BOX_WIDTH } : { path, width }))
        : toLetters(to).map((letter) => glyphOf(letter, face)),
    )
    const width = Math.max(start.width, end.width)
    const inset = (own: number) => (width - own) * { start: 0, middle: 0.5, end: 1 }[align]
    const place = ({ shapes, width: own }: typeof start) =>
      shapes.filter(({ path }) => path).map((shape) => ({ ...shape, x: shape.x + inset(own) }))
    const [a, b] = [place(start), place(end)]
    return { pairs: Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]] as const), width }
  }, [from, to, face, align])

  const paths = useRef<SVGGElement>(null)
  const there = length + Math.max(0, pairs.length - 1) * stagger

  const root = useTextMotion({
    // a loop goes back the way it came, so it never jumps
    duration: loop ? there * 2 + STAND : there,
    still: there,
    play, loop, speed, delay, progress,
    draw: (time) => {
      const way = loop && time > there + STAND ? Math.max(0, there * 2 + STAND - time) : Math.min(time, there)
      pairs.forEach(([a, b], i) => {
        const element = paths.current?.children[i]
        const order = origin === 'start' ? i : pairs.length - 1 - i
        const share = easeInOut((way - order * stagger) / length)
        // a letter without a partner closes to, or opens from, a point in its own middle
        const start = a ?? { path: b.path, x: b.x + b.width / 2 }
        const end = b ?? { path: a.path, x: a.x + a.width / 2 }
        const isGone = (!a && share === 0) || (!b && share === 1)
        setStyle(element, 'display', isGone ? 'none' : 'inline')
        if (isGone) return
        // at both ends the letter is exact, not sampled
        const isStill = share === 0 || share === 1
        const { path, x } = share === 0 ? start : end
        element?.setAttribute('transform', isStill ? `translate(${x} 0)` : '')
        element?.setAttribute(
          'd',
          isStill
            ? path
            : morphPath(
                outlineOf(start.path),
                outlineOf(end.path),
                share,
                { x: start.x, y: a ? 0 : -360, scale: a ? 1 : 0 },
                { x: end.x, y: b ? 0 : -360, scale: b ? 1 : 0 },
              ),
        )
      })
    },
  })

  return (
    <span ref={root} data-slot="morph-text" className={cn('inline-block', className)} style={accentStyle(accent, style)} {...props}>
      <span className="sr-only">{to ?? from}</span>
      <svg
        aria-hidden
        viewBox={`0 ${-ASCENT} ${width} ${ASCENT + DESCENT}`}
        className="inline-block max-w-full overflow-visible"
        style={{ width: `${width / 1000}em`, aspectRatio: `${width} / ${ASCENT + DESCENT}`, verticalAlign: `${-DESCENT / 1000}em` }}
      >
        <g ref={paths} fill="currentColor" fillRule="evenodd">
          {pairs.map((_, i) => (
            <path key={i} />
          ))}
        </g>
      </svg>
    </span>
  )
}
