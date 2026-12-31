import { useId, useRef } from 'react'

import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { CODE_ADVANCE, CODE_SIZE, HEX_CODES, INKS } from '../hello-film.constants'
import { boxesCamera } from '../hello-film.motion'
import { monoPath, move, write, writeEdges } from '../hello-film.utils'
import { MORPH_START } from '../sentence-layout'

const [HALF_WIDTH, HALF_HEIGHT] = [372, 70]
const wipe = track([220.5, -372], [222, -345], [224, -120], [226, 290], [228, 372], [242, 372])

const BOXES = HEX_CODES.flatMap((code, slot) => {
  const order = HEX_CODES.length - 1 - slot
  return code ? [{ code, x: (slot - 6) * CODE_ADVANCE + 30, start: MORPH_START + (order > 5 ? order - 1 : order) * 0.7 }] : []
})
const digits = (text: string, y: number) =>
  Array.from(text, (digit, i) => monoPath(digit, { size: 19, x: (i - 1) * 11.4, y }))

/**
 * The greeting in Unicode, each code in the box a font shows for a letter it does not have. The codes
 * type themselves, and a caret wipes the row to paper.
 */
export function BoxRow() {
  const { accent } = useFilmStage()
  const id = useId()
  const boxes = useRef<SVGGElement>(null)
  const comma = useRef<SVGPathElement>(null)
  const paper = useRef<SVGRectElement>(null)
  const caret = useRef<SVGRectElement>(null)
  const clip = useRef<SVGRectElement>(null)

  const root = usePart(MORPH_START, 242, (frame, group) => {
    const { x, y, scale } = boxesCamera(frame)
    write(group, { transform: move(x, y, scale) })
    BOXES.forEach(({ start }, i) => {
      const [outline, ...typed] = Array.from(boxes.current?.children[i].children ?? [])
      write(outline, { display: frame >= start + 6 ? 'inline' : 'none' })
      typed.forEach((digit, order) => {
        write(digit, { display: frame >= start + 6 + order * 0.6 ? 'inline' : 'none' })
      })
    })
    write(comma.current, { display: frame >= MORPH_START + 5 * 0.7 + 6 ? 'inline' : 'none' })
    const edge = wipe(frame)
    writeEdges(paper.current, [-HALF_WIDTH, -HALF_HEIGHT, edge, HALF_HEIGHT])
    writeEdges(clip.current, [-HALF_WIDTH, -HALF_HEIGHT, edge, HALF_HEIGHT])
    write(caret.current, { x: edge - 3, display: frame >= 220.5 && frame < 228.5 ? 'inline' : 'none' })
  })

  const row = (ink: string, stroke: string) => (
    <>
      {BOXES.map(({ code, x }) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x={-24} y={-37} width={48} height={74} fill="none" stroke={stroke} strokeWidth={2} />
          {[...digits('00', -5), ...digits(code, 18)].map((digit, i) => (
            <path key={i} d={digit} fill={ink} />
          ))}
        </g>
      ))}
    </>
  )

  return (
    <g ref={root} data-slot="film-box-row">
      <g ref={boxes}>{row('#c5c7cb', '#a9abb0')}</g>
      <path ref={comma} d={monoPath(',', { size: CODE_SIZE, x: -CODE_ADVANCE, y: 36 })} fill="#ffffff" />
      <clipPath id={id}>
        <rect ref={clip} />
      </clipPath>
      <rect ref={paper} fill={INKS.paper} />
      <g clipPath={`url(#${id})`}>
        {row(INKS.ink, INKS.ink)}
        <path d={monoPath(',', { size: CODE_SIZE, x: -CODE_ADVANCE, y: 36 })} fill={INKS.ink} />
      </g>
      <rect ref={caret} y={-76} width={8} height={156} fill={accent} />
    </g>
  )
}
