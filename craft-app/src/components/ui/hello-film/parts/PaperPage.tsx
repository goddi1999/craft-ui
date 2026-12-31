import { useRef } from 'react'

import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { INKS } from '../hello-film.constants'
import { write, writeEdges } from '../hello-film.utils'

const left = track([231, 626], [234, 626], [235, 620], [236, 564], [237, 160], [238, 36], [239, 4], [240, -30])
const right = track([231, 1606], [234, 1608], [235, 1612], [236, 1644], [237, 1844], [238, 1904], [239, 1922], [240, 1950])
const top = track([231, 447], [234, 449], [235, 452], [236, 444], [237, 424], [238, 340], [239, 68], [240, 0], [241, -20])
const bottom = track([231, 632], [234, 630], [235, 627], [236, 632], [237, 656], [238, 740], [239, 1008], [240, 1062], [241, 1110])

/** The selected row bursts open into a sheet of paper: first to the sides, then up and down. */
export function PaperPage() {
  const { accent } = useFilmStage()
  const paper = useRef<SVGRectElement>(null)
  const caret = useRef<SVGRectElement>(null)
  const root = usePart(231, 298, (frame) => {
    const [x, y, end, foot] = [left(frame), top(frame), right(frame), bottom(frame)]
    writeEdges(paper.current, [x, y, end, foot])
    writeEdges(caret.current, [end - 5, y - 12, end + 6, foot + 12])
    write(caret.current, { display: frame >= 235.5 && frame < 239 ? 'inline' : 'none' })
  })
  return (
    <g ref={root} data-slot="film-paper-page">
      <rect ref={paper} fill={INKS.paper} />
      <rect ref={caret} fill={accent} />
    </g>
  )
}
