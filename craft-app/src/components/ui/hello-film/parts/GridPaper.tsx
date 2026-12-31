import { useRef } from 'react'

import { mixColors } from '@/lib/colors'
import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { INKS, STAGE } from '../hello-film.constants'
import { monoPath, move, write, writeEdges } from '../hello-film.utils'
import { Hatch } from './Guides'

const [CELL, GUTTER, TOP] = [184, 33, 74]
const COLUMNS = Array.from({ length: 10 }, (_, i) => 179 + (i - 1) * 218.3)
/** The sheet ends with its last row. */
const FOOT = TOP + 6 * CELL
const ROWS = Array.from({ length: 7 }, (_, i) => TOP + i * CELL)
/** The column that is written in. */
const CELL_X = 1086

const slide = track([290, -110], [291, -92], [292, -66], [293, -10], [294, 74], [295, 257], [296, 626], [297, 898], [298, 1010], [299, 1054], [300, 1074], [303, 1083])
const inkTop = track([296, 522], [297, 270], [298, 78], [299, 258], [300, 258], [301.5, 442])
const inkBottom = track([296, 534], [297, 284], [298, 270], [299, 274], [300, 454], [301.5, 640])

/** Manuscript paper comes down like the next sheet, and a block of ink fills cell after cell. */
export function GridPaper() {
  const { accent } = useFilmStage()
  const ink = useRef<SVGRectElement>(null)
  const tag = useRef<SVGGElement>(null)
  const letter = useRef<SVGGElement>(null)
  const root = usePart(290, 334, (frame, group) => {
    write(group, { transform: move(0, slide(frame) - STAGE.height) })
    const bottom = inkBottom(frame)
    writeEdges(ink.current, [CELL_X, Math.min(inkTop(frame), bottom - 14), CELL_X + CELL, bottom])
    write(tag.current, { transform: move(CELL_X, bottom) })
    write(letter.current, { display: frame >= 299 ? 'inline' : 'none' })
  })
  const rule = mixColors(accent, INKS.paper, 0.65)

  return (
    <g ref={root} data-slot="film-grid-paper">
      <rect x={-20} y={-20} width={STAGE.width + 40} height={FOOT + 20} fill={INKS.paper} />
      {COLUMNS.map((x) => (
        <Hatch key={x} x={x} width={GUTTER} height={FOOT} stroke={mixColors(accent, INKS.paper, 0.85)} />
      ))}
      <path
        d={COLUMNS.map(
          (x) => `M${x} 0V${FOOT}M${x + GUTTER} 0V${FOOT}${ROWS.map((y) => `M${x + GUTTER} ${y}h${CELL}`).join('')}`,
        ).join('')}
        fill="none"
        stroke={rule}
        strokeWidth={1.6}
      />
      {/* the fishtails that mark the fold of the sheet */}
      <path d="M404 230h21v48l-10.5 -13l-10.5 13ZM404 786l10.5 14l10.5 -14v48h-21Z" fill={accent} />
      <g ref={letter}>
        <rect x={CELL_X} y={TOP} width={CELL} height={CELL} fill="none" stroke={accent} strokeWidth={2} />
        <text
          x={CELL_X + CELL / 2}
          y={TOP + 148}
          textAnchor="middle"
          fill={INKS.ink}
          style={{ font: "500 158px 'Hiragino Sans', 'Noto Sans JP', 'Yu Gothic', sans-serif" }}
        >
          こ
        </text>
      </g>
      <rect ref={ink} fill={accent} />
      <g ref={tag}>
        <rect width={70} height={45} fill={accent} />
        <path d={monoPath('ja', { size: 31, x: 35, y: 32, align: 'middle' })} fill="#ffffff" />
      </g>
    </g>
  )
}
