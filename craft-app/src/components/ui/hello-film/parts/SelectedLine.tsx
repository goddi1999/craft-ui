import { useRef } from 'react'

import { track } from '@/lib/film'

import { usePart } from '../film-context'
import { cameraTransform } from '../hello-film.motion'
import { write } from '../hello-film.utils'
import { Crosses } from './Guides'

const FAR = 4000
const [HALF_WIDTH, HALF_HEIGHT] = [372, 70]
const CORNERS = [-HALF_WIDTH, HALF_WIDTH].flatMap((x) => [-HALF_HEIGHT, HALF_HEIGHT].map((y) => [x, y] as const))
const strength = track([57, 1], [63, 0], [175, 0], [183, 1])

/** The lit row of the editor, with hairlines around the greeting. It fades while the code is a wall. */
export function SelectedLine() {
  const lines = useRef<SVGGElement>(null)
  const root = usePart(0, 242, (frame, group) => {
    write(group, { transform: cameraTransform(frame) })
    write(lines.current, { opacity: strength(frame) })
  })

  return (
    <g ref={root} data-slot="film-selected-line">
      <g ref={lines}>
        <rect x={-FAR} y={-HALF_HEIGHT} width={FAR * 2} height={HALF_HEIGHT * 2} fill="#0d0f12" />
        <path
          d={`M${-FAR} ${-HALF_HEIGHT}H${FAR}M${-FAR} ${HALF_HEIGHT}H${FAR}M${-HALF_WIDTH} ${-FAR}V${FAR}M${HALF_WIDTH} ${-FAR}V${FAR}`}
          stroke="#23262c"
        />
        <Crosses points={CORNERS} size={6} stroke="#6a6d75" />
      </g>
    </g>
  )
}
