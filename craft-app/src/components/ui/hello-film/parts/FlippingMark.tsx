import { useRef } from 'react'

import { mixColors } from '@/lib/colors'
import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { INKS } from '../hello-film.constants'
import { pageScroll } from '../hello-film.motion'
import { between, colorAt, move, write } from '../hello-film.utils'

/** The mark is drawn, not typed: a wedge and a dot around 0, 0. */
const BAR = 'M-26 -155L26 -155L20 52L-20 52Z'
const DOT = { cy: 121, r: 31 }
const HOME = { x: 1559, y: 772 }

/** The poses of the flight, each held for one frame, so the eye reads an arc. */
const flightX = track([252, HOME.x], [253, 1431], [254, 954], [255, 209], [256, 257], [257, 257])
const flightY = track([252, HOME.y], [253, 323], [254, 88], [255, 165], [256, 402], [257, 402])
const flightTurn = track([252, 0], [253, -45], [254, -90], [255, -135], [256, -180])

/** What the mark leaves behind on its way. Each goes as it came: one after the other. */
const TRACES = [
  { x: 1431, y: 323, turn: -45, from: 254, to: 257.6 },
  { x: 954, y: 88, turn: -90, from: 255, to: 258.6 },
  { x: 209, y: 165, turn: -135, from: 256, to: 260 },
]

function Mark() {
  return (
    <>
      <path d={BAR} />
      <circle {...DOT} />
    </>
  )
}

/** The exclamation mark flies over the greeting, turns upside down and lands in front of it. */
export function FlippingMark() {
  const { accent } = useFilmStage()
  const traces = useRef<SVGGElement>(null)
  const last = useRef<SVGGElement>(null)
  const flying = useRef<SVGGElement>(null)
  const root = usePart(252, 276, (frame, group) => {
    write(group, { transform: move(0, pageScroll(frame)) })
    write(last.current, { fill: frame < 252.9 ? accent : INKS.ink })
    write(flying.current, {
      transform: move(flightX(frame), flightY(frame), 1, 1, flightTurn(frame)),
      fill: colorAt(frame, [[256, accent], [257, INKS.ink]]),
    })
    TRACES.forEach(({ from, to }, i) => {
      write(traces.current?.children[i], {
        opacity: frame < from ? 0 : 0.9 * (1 - between(frame, to, to + 0.8)),
      })
    })
  })

  return (
    <g ref={root} data-slot="film-flipping-mark">
      <g ref={traces} fill="none" stroke={mixColors(accent, INKS.paper, 0.25)} strokeWidth={2}>
        {TRACES.map(({ x, y, turn }) => (
          <g key={turn} transform={move(x, y, 1, 1, turn)}>
            <Mark />
          </g>
        ))}
      </g>
      <g ref={last} transform={move(HOME.x, HOME.y)}>
        <Mark />
      </g>
      <g ref={flying}>
        <Mark />
      </g>
    </g>
  )
}
