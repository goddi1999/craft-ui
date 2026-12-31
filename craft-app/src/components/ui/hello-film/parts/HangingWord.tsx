import { useId, useRef, useState } from 'react'

import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { INKS, STAGE } from '../hello-film.constants'
import { between, easeOut, lerp, move, write, writeEdges } from '../hello-film.utils'
import { Caret } from './Caret'
import { Crosses, Hatch } from './Guides'

/** Devanagari joins and stacks its letters, which only the text engine of the browser does right. */
const FONT = "600 100px 'Kohinoor Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif"
const PIECES = ['न', 'म', 'स्ते', 'दु', 'नि', 'या'] as const
/** The second word begins with this piece. */
const SECOND_WORD = 3
const FALLS = [267.6, 268.5, 269.4, 271, 272, 273.8]
const [LEFT, WIDTH] = [78, 1660]

const edgeY = track([265, 1300], [266, 1100], [267, 867], [268, 695], [269, 607], [270, 544], [271, 505], [272, 482], [273, 468], [275, 454], [278, 438], [282, 431])
const leave = track([286, 0], [288, 2], [289, 5], [290, 10], [291, 20], [292, 42], [293, 86], [294, 176], [295, 360], [296, 760], [297, 1000], [298.5, 1090], [300, 1105])
const caretX = track([267, 1500], [268, 268], [269, 96], [270, 408], [271, 776], [272, 1052], [273, 1276], [274, 1437], [276, 1643], [279, 1770], [282, 1781])

const runOut = track([291, 0], [292, 0.31], [293, 0.94], [294, 1])
/** The caret is drawn back into the edge. */
const retreat = track([290.6, 0], [291, 8], [292, 220], [293, 340], [294, 400])

type Layout = { size: number; stops: number[]; hang: number }

/** Font size and places for the font this browser has. The head line hangs from the edge. */
function measure(): Layout | null {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return null
  context.font = FONT
  const space = context.measureText(' ').width * 0.9
  let x = 0
  const stops = PIECES.map((piece, i) => {
    if (i === SECOND_WORD) x += space
    const at = x
    x += context.measureText(piece).width
    return at
  })
  const scale = WIDTH / x
  return {
    size: 100 * scale,
    stops: [...stops, x].map((stop) => LEFT + stop * scale),
    hang: context.measureText('न').actualBoundingBoxAscent * scale,
  }
}

/**
 * A black page comes up, and a word hangs from its edge as Devanagari hangs from its head line. What
 * stands above the edge is dark, what hangs below is light.
 */
export function HangingWord() {
  const { accent } = useFilmStage()
  const id = useId()
  // the size depends on the font that is really there
  const [layout] = useState(measure)
  const dark = useRef<SVGGElement>(null)
  const light = useRef<SVGGElement>(null)
  const guides = useRef<SVGGElement>(null)
  const line = useRef<SVGRectElement>(null)
  const caret = useRef<SVGGElement>(null)

  const root = usePart(265, 299, (frame, group) => {
    write(group, { transform: move(0, edgeY(frame) + leave(frame)) })
    if (!layout) return
    PIECES.forEach((_, i) => {
      const since = frame - FALLS[i]
      const x = layout.stops[i]
      write(light.current?.children[i], {
        transform: move(x, layout.hang - layout.size * 1.05 * (1 - between(since, 0, 7)) ** 2.4),
        display: since >= 0 ? 'inline' : 'none',
      })
      // the marks above the line push through a little later
      write(dark.current?.children[i], {
        transform: move(x, layout.hang + 70 * (1 - easeOut((since - 3.6) / 4))),
        display: since >= 3.6 ? 'inline' : 'none',
      })
    })
    Array.from(guides.current?.children ?? []).forEach((rule, i) => {
      write(rule, { y2: lerp(-420, 900, easeOut((frame - 268 - i * 0.8) / 7)) })
    })
    const x = caretX(frame)
    const end = lerp(1925, x + 17, easeOut((frame - 277) / 5))
    // before it leaves, the caret runs out along the edge again
    const out = runOut(frame)
    const gone = between(frame, 294, 295)
    writeEdges(line.current, frame < 291 ? [x, 0, Math.max(end, x), 17] : [lerp(lerp(x, -10, out), 860, gone), 0, lerp(lerp(x + 17, 1925, out), 1370, gone), 17])
    write(line.current, { display: frame >= 267.5 && frame < 295.5 ? 'inline' : 'none' })
    write(caret.current, {
      transform: move(x, -retreat(frame)),
      display: frame >= 269.6 && frame < 294 ? 'inline' : 'none',
    })
  })

  const pieces = PIECES.map((piece, i) => (
    <text key={i} style={{ font: FONT, fontSize: layout?.size }}>
      {piece}
    </text>
  ))
  const stops = layout?.stops ?? []

  return (
    <g ref={root} data-slot="film-hanging-word">
      <clipPath id={`${id}-above`}>
        <rect x={-50} y={-500} width={2020} height={500} />
      </clipPath>
      <clipPath id={`${id}-below`}>
        <rect x={-50} width={2020} height={1200} />
      </clipPath>
      <rect x={-20} width={STAGE.width + 40} height={2600} fill={INKS.black} />
      <g opacity={0.26} stroke="#8a8d95" strokeWidth={1.5}>
        <g ref={guides}>
          {stops.map((x) => (
            <line key={x} x1={x} x2={x} y1={-420} />
          ))}
        </g>
        <path d={`M0 228H${STAGE.width}M0 338H${STAGE.width}M0 -84H${STAGE.width}`} />
        <Crosses points={stops.map((x) => [x, 228] as const)} size={7} />
      </g>
      {layout && (
        <Hatch x={stops[SECOND_WORD] - 60} y={4} width={58} height={700} step={9} stroke="#4a4d55" />
      )}
      <g clipPath={`url(#${id}-above)`} fill={INKS.ink}>
        <g ref={dark}>{pieces}</g>
      </g>
      <g clipPath={`url(#${id}-below)`} fill={INKS.paper}>
        <g ref={light}>{pieces}</g>
      </g>
      <rect ref={line} fill={accent} />
      <g clipPath={`url(#${id}-below)`}>
        <g ref={caret}>
          <Caret variant="drop" width={17} height={378} tag="hi" tagHeight={50} />
        </g>
      </g>
    </g>
  )
}
