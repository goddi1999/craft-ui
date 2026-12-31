import { useEffect, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT_COLOR, accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { between, easeOut, isSpace, lerp, setStyle, setVisible, toPieces } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

export type GuideTextProps = TextBlockProps & {
  children: string
  /** Which construction lines are drawn. */
  guides?: 'all' | 'lines' | 'letters' | 'none'
  /** The place of the letter with a ring around it, from 0. -1 draws none. */
  ring?: number
  /** Seconds from one letter to the next. */
  stagger?: number
}

type Metrics = { width: number; stops: number[]; cap: number; x: number; base: number; descent: number }

/** Reads where the font that is really there puts its lines, in pixels of the block. */
function measure(root: HTMLElement): Metrics | null {
  const probe = root.querySelector<HTMLElement>('[data-guide=baseline]')
  const letters = Array.from(root.querySelectorAll<HTMLElement>('[data-guide=letter]'))
  const context = document.createElement('canvas').getContext('2d')
  const last = letters.at(-1)
  if (!probe || !last || !context) return null
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(root)
  context.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`
  const base = probe.offsetTop
  return {
    width: last.offsetLeft + last.offsetWidth,
    stops: [...letters.map((letter) => letter.offsetLeft), last.offsetLeft + last.offsetWidth],
    base,
    cap: base - context.measureText('H').actualBoundingBoxAscent,
    x: base - context.measureText('x').actualBoundingBoxAscent,
    descent: base + context.measureText('p').actualBoundingBoxDescent,
  }
}

/** Seconds one guide takes to draw, and when it steps back again. */
const [DRAW, SETTLE] = [0.28, 0.45]

/** Type on its construction lines. The guide of a letter is drawn, and the letter lands on it. */
export function GuideText({
  children,
  guides = 'all',
  ring = -1,
  stagger = 0.07,
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: GuideTextProps) {
  const letters = useMemo(() => toPieces(children), [children])
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const across = useRef<SVGGElement>(null)
  const down = useRef<SVGGElement>(null)
  const circle = useRef<SVGGElement>(null)
  const hasRing = metrics !== null && letters[ring] !== undefined && !isSpace(letters[ring])

  const root = useTextMotion({
    duration: letters.length * stagger + DRAW + SETTLE,
    play, loop, speed, delay, progress,
    draw: (time) => {
      root.current?.querySelectorAll('[data-guide=letter]').forEach((letter, i) => {
        setVisible(letter, time >= i * stagger + 0.08)
      })
      Array.from(across.current?.children ?? []).forEach((line) => {
        setStyle(line, 'transform', `scaleX(${easeOut(time / 0.4)})`)
      })
      Array.from(down.current?.children ?? []).forEach((line, i) => {
        const since = time - i * stagger
        setStyle(line, 'transform', `scaleY(${easeOut(since / DRAW)})`)
        setStyle(line, 'opacity', String(lerp(0.8, 0.22, between(since, DRAW, DRAW + SETTLE))))
      })
      const since = time - ring * stagger - 0.08
      setStyle(circle.current, 'transform', `scale(${lerp(1.3, 1, easeOut(since / 0.35))})`)
      setStyle(circle.current, 'opacity', String(easeOut(since / 0.1)))
    },
  })

  // measures again when the font arrives or the size changes
  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new ResizeObserver(() => setMetrics(measure(element)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [root, children])

  const showsLines = guides === 'all' || guides === 'lines'
  const showsLetters = guides === 'all' || guides === 'letters'

  return (
    <span
      ref={root}
      data-slot="guide-text"
      className={cn('relative inline-block whitespace-nowrap', className)}
      style={accentStyle(accent, style)}
      {...props}
    >
      <span className="sr-only">{children}</span>
      {metrics && (
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
          <g ref={across} stroke="currentColor" opacity={0.22}>
            {showsLines &&
              [metrics.cap, metrics.x, metrics.base, metrics.descent].map((y, i) => (
                <line key={i} x1="-4%" x2="104%" y1={y} y2={y} style={{ transformOrigin: `-4% ${y}px` }} />
              ))}
          </g>
          <g ref={down} stroke="currentColor">
            {showsLetters &&
              metrics.stops.map((x, i) => {
                const reach = (metrics.base - metrics.cap) * 0.35
                const top = metrics.cap - reach
                return <line key={i} x1={x} x2={x} y1={top} y2={metrics.descent + reach} style={{ transformOrigin: `${x}px ${top}px` }} />
              })}
          </g>
          {hasRing && (
            <g ref={circle} stroke={ACCENT_COLOR} strokeWidth={1.5} style={{ transformOrigin: `${(metrics.stops[ring] + metrics.stops[ring + 1]) / 2}px ${(metrics.x + metrics.base) / 2}px` }}>
              <circle
                cx={(metrics.stops[ring] + metrics.stops[ring + 1]) / 2}
                cy={(metrics.x + metrics.base) / 2}
                r={Math.max(metrics.stops[ring + 1] - metrics.stops[ring], metrics.base - metrics.x) * 0.56}
              />
              <path d={`M${(metrics.stops[ring] + metrics.stops[ring + 1]) / 2 - 5} ${(metrics.x + metrics.base) / 2}h10m-5 -5v10`} />
            </g>
          )}
        </svg>
      )}
      <span aria-hidden className="relative">
        <span data-guide="baseline" className="inline-block size-0" />
        {letters.map((letter, i) => (
          <span key={i} data-guide="letter" className="inline-block whitespace-pre">
            {letter}
          </span>
        ))}
      </span>
    </span>
  )
}
