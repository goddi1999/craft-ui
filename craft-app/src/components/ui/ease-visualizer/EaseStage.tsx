import { useId, useImperativeHandle, useRef, type Ref } from 'react'

import { cn } from '@/lib/utils'

import { DISTANCE, GRID, SIZE } from './ease-visualizer.constants'
import type { EaseView } from './ease-visualizer.types'
import { toY, type ValueRange } from './ease-visualizer.utils'
import type { PreviewFrame } from './use-ease-preview'

export type EaseStageHandle = {
  draw: (frame: PreviewFrame) => void
  setPlaying: (playing: boolean) => void
}

type EaseStageProps = {
  ref: Ref<EaseStageHandle>
  view: EaseView
  path: string
  range: ValueRange
  label: string
}

// the rail sits right of the graph, like the docs' slider
const RAIL_X = SIZE + 48
const LINES = Array.from({ length: GRID + 1 }, (_, i) => (i / GRID) * SIZE)

/**
 * The picture of the ease: a graph that draws itself as the preview runs, with a dot riding a
 * rail beside it, or the same value as a clock hand or a rising box.
 */
export function EaseStage({ ref, view, path, range, label }: EaseStageProps) {
  const id = useId()
  const reveal = useRef<SVGRectElement>(null)
  const across = useRef<SVGLineElement>(null)
  const down = useRef<SVGLineElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  const hand = useRef<SVGGElement>(null)
  const box = useRef<SVGRectElement>(null)
  const cross = useRef<SVGGElement>(null)
  const valueText = useRef<HTMLSpanElement>(null)
  const progressText = useRef<HTMLSpanElement>(null)

  useImperativeHandle(ref, () => ({
    draw: ({ progress, value }) => {
      const x = progress * SIZE
      const y = toY(value, range)
      reveal.current?.setAttribute('width', String(x))
      across.current?.setAttribute('x1', String(x))
      across.current?.setAttribute('y1', String(y))
      across.current?.setAttribute('y2', String(y))
      down.current?.setAttribute('x1', String(x))
      down.current?.setAttribute('x2', String(x))
      down.current?.setAttribute('y1', String(y))
      dot.current?.setAttribute('cy', String(y))
      hand.current?.setAttribute('transform', `rotate(${value * 360} 250 250)`)
      box.current?.setAttribute('y', String(y - 40))
      if (valueText.current) valueText.current.textContent = String(Math.round(value * DISTANCE))
      if (progressText.current) progressText.current.textContent = progress.toFixed(2)
    },
    setPlaying: (playing) => {
      cross.current?.setAttribute('opacity', playing ? '1' : '0')
      if (!playing) reveal.current?.setAttribute('width', String(SIZE))
    },
  }))

  const zero = toY(0, range)
  const one = toY(1, range)
  const scaled = range.low !== 0 || range.high !== 1

  return (
    <div className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
      <p className="text-xs text-muted-foreground tabular-nums [writing-mode:vertical-rl] rotate-180">
        value: <span ref={valueText}>{DISTANCE}</span>
      </p>
      <div className="flex flex-col items-center gap-2">
        <svg
          viewBox={`-6 -24 ${RAIL_X + 30} ${SIZE + 48}`}
          role="img"
          aria-label={label}
          className="w-full overflow-visible"
        >
          <defs>
            <linearGradient id={`${id}-line`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="20%" stopColor="#0ae448" />
              <stop offset="65%" stopColor="#abff84" />
            </linearGradient>
            <clipPath id={`${id}-reveal`}>
              <rect ref={reveal} x="-10" y="-2000" width={SIZE} height="4000" />
            </clipPath>
          </defs>

          {view === 'graph' && (
            <>
              <g className="stroke-foreground/12" strokeWidth="1" vectorEffect="non-scaling-stroke">
                {LINES.map((at) => (
                  <line key={`v${at}`} x1={at} x2={at} y1="0" y2={SIZE} />
                ))}
                {LINES.map((at) => (
                  <line key={`h${at}`} x1="0" x2={SIZE} y1={at} y2={at} />
                ))}
              </g>
              {/* on a scaled graph the start and end values get their own lines */}
              {scaled && (
                <g className="stroke-foreground/35" strokeWidth="1" strokeDasharray="6 6">
                  <line x1="0" x2={SIZE} y1={zero} y2={zero} />
                  <line x1="0" x2={SIZE} y1={one} y2={one} />
                </g>
              )}
              <path
                d={path}
                fill="none"
                stroke={`url(#${id}-line)`}
                strokeWidth="3"
                strokeLinejoin="round"
                clipPath={`url(#${id}-reveal)`}
              />
              <g ref={cross} opacity="0" className="stroke-[#0ae448]/70 dark:stroke-[#abff84]/60" strokeWidth="1">
                <line ref={across} x1="0" x2={RAIL_X} y1={SIZE} y2={SIZE} />
                <line ref={down} x1="0" x2="0" y1={SIZE} y2={SIZE} />
              </g>
            </>
          )}

          {view === 'clock' && (
            <g>
              <circle cx="250" cy="250" r="210" fill="none" className="stroke-foreground/15" strokeWidth="2" />
              <circle cx="250" cy="250" r="8" fill="#abff84" />
              <g ref={hand}>
                {/* a straight line has no width for a gradient to span, so the hand is one colour */}
                <line x1="250" y1="250" x2="250" y2="62" stroke="#abff84" strokeWidth="6" strokeLinecap="round" />
                <circle cx="250" cy="62" r="14" fill="#abff84" />
              </g>
            </g>
          )}

          {view === 'box' && (
            <g>
              <line x1="250" x2="250" y1="0" y2={SIZE} className="stroke-foreground/12" strokeWidth="2" strokeDasharray="6 8" />
              <rect ref={box} x="210" y={SIZE - 40} width="80" height="80" rx="16" fill={`url(#${id}-line)`} />
            </g>
          )}

          {/* the rail: the dot sits where the value is, in every view */}
          <line x1={RAIL_X} x2={RAIL_X} y1={Math.min(0, one)} y2={Math.max(SIZE, zero)} className="stroke-foreground/20" strokeWidth="2" />
          <circle ref={dot} cx={RAIL_X} cy={one} r="15" fill={`url(#${id}-line)`} />
        </svg>
        <p className={cn('text-xs text-muted-foreground')}>
          progress: <span ref={progressText} className="tabular-nums">1.00</span>
        </p>
      </div>
    </div>
  )
}
