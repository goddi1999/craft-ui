import { useRef } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT_COLOR, accentStyle } from './text-dna.style'
import type { TextBlockProps } from './text-dna.types'
import { between, easeOut, setStyle } from './text-dna.utils'
import { useTextMotion } from './use-text-motion'

export type WheelLine = readonly [before: string, after?: string]

export type LineWheelProps = TextBlockProps & {
  /** What stands before and after the fixed text, line by line. */
  lines: readonly WheelLine[]
  /** The text in the middle, which stays while the lines turn. */
  children: string
  /** Seconds each line stands, its turn included. */
  hold?: number
  /** Lines that show above and below. */
  reach?: number
  /** Repeats the fixed text in the lines above and below. */
  repeat?: boolean
}

/** Seconds: one turn, and how much later the end of a line follows its beginning. */
const [TURN, LAG] = [0.26, 0.045]
/** Seconds a line keeps its colour after it has arrived. */
const GLOW = 0.24
const LINE = 1.4

/** Lines turn past a text that stands still. Each one lights up as it arrives. */
export function LineWheel({
  lines,
  children,
  hold = 0.6,
  reach = 2,
  repeat = true,
  accent,
  play,
  loop,
  speed,
  delay,
  progress,
  className,
  style,
  ...props
}: LineWheelProps) {
  const sides = useRef<(HTMLSpanElement | null)[]>([])
  const count = lines.length
  const step = Math.max(hold, TURN + LAG)
  const turns = loop ? count : count - 1

  /** Which line stands in the middle, with the turns in between. */
  const positionAt = (time: number) => {
    const turn = Math.floor(time / step)
    return Math.min(turns, turn + easeOut((time - turn * step - (step - TURN - LAG)) / TURN))
  }

  /** 0 to 1: the colour comes with the turn and fades once the line stands. */
  const flashAt = (time: number) => {
    const turn = Math.floor(time / step + 1e-6)
    const since = time - turn * step
    if (since > GLOW && turn < turns) return between(since, step - TURN - LAG, step - TURN + 0.02)
    // the first line has not turned, unless the wheel has gone round
    return turn === 0 && !loop ? 0 : 1 - between(since, 0.02, GLOW)
  }

  const root = useTextMotion({
    // without a loop the last line still has to lose its colour
    duration: turns * step + (loop ? 0 : GLOW),
    still: loop ? 0.5 * step : undefined,
    rest: 0,
    play, loop, speed, delay, progress,
    draw: (time) => {
      sides.current.forEach((side, s) => {
        const position = positionAt(Math.max(0, time - s * LAG))
        Array.from(side?.children ?? []).forEach((line, i) => {
          let rows = i - position
          // in a loop the first line follows the last
          if (loop) rows = ((((rows + count / 2) % count) + count) % count) - count / 2
          const far = Math.abs(rows)
          setStyle(line, 'transform', `translateY(${(rows * LINE).toFixed(3)}em)`)
          const shade = 1 - 0.55 * Math.min(1, far) - (0.35 * Math.max(0, far - 1)) / reach
          setStyle(line, 'opacity', far > reach + 0.5 ? '0' : Math.max(0, shade).toFixed(3))
          const flash = Math.round(position) % count === i ? flashAt(time) : 0
          setStyle(line, 'color', flash > 0.01 ? `color-mix(in oklab, ${ACCENT_COLOR} ${Math.round(flash * 100)}%, currentColor)` : '')
        })
      })
    },
  })

  const side = (s: 0 | 1) => (
    <span
      ref={(element) => void (sides.current[s] = element)}
      className={cn('grid', s === 0 ? 'justify-items-end' : 'justify-items-start')}
    >
      {lines.map((line, i) => (
        <span key={i} className="[grid-area:1/1] text-left whitespace-pre">
          {line[s] || ' '}
        </span>
      ))}
    </span>
  )

  return (
    <span
      ref={root}
      data-slot="line-wheel"
      className={cn('inline-block max-w-full overflow-clip', className)}
      style={accentStyle(accent, { lineHeight: LINE, ...style })}
      {...props}
    >
      <span className="sr-only">{lines.map(([before, after = '']) => `${before}${children}${after}`).join(', ')}</span>
      <span aria-hidden className="inline-grid grid-cols-[auto_auto_auto]" style={{ paddingBlock: `${reach * LINE}em` }}>
        {side(0)}
        <span className="relative whitespace-pre">
          {children}
          {repeat &&
            Array.from({ length: reach * 2 + 1 }, (_, i) => i - reach)
              .filter((row) => row !== 0)
              .map((row) => (
                <span
                  key={row}
                  className="absolute left-0 top-0"
                  style={{ transform: `translateY(${row * LINE}em)`, opacity: 0.45 - ((Math.abs(row) - 1) * 0.35) / reach }}
                >
                  {children}
                </span>
              ))}
        </span>
        {side(1)}
      </span>
    </span>
  )
}
