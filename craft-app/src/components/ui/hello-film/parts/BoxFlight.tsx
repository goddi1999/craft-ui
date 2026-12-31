import { useRef } from 'react'

import { mixColors } from '@/lib/colors'
import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { GREETING, GREETING_SIZE } from '../greeting-layout'
import { INKS } from '../hello-film.constants'
import { SANS_GLYPHS } from '@/components/ui/text-dna'
import { between, colorAt, lerp, monoPath, move, placePath, write, writeEdges } from '../hello-film.utils'

/** Old code and new code of every box, first line then second. */
const CODES = [['68', '48'], ['65', '6F'], ['6C', '6C'], ['6C', ''], ['6F', '61'], ['77', '6D'], ['6F', '75'], ['72', '6E'], ['6C', '64'], ['64', '6F']] as const
/** Left edge of each box while they still stand in the row. */
const ROW_LEFT = [644, 724, 802, 881, 960, 1208, 1284, 1363, 1442, 1522]
const [ROW_TOP, BOX_WIDTH, BOX_HEIGHT] = [494, 64, 92]

const [first, second] = GREETING
const LETTER_OF = [0, 1, 2, null, 3, 0, 1, 2, 3, 4]

const BOXES = CODES.map(([before, after], i) => {
  const line = i < 5 ? first : second
  const letter = LETTER_OF[i]
  const [from, to] =
    letter === null ? [first.stops[3] - 5, first.stops[3] + 4] : [line.stops[letter] + 12, line.stops[letter + 1] - 12]
  const order = i < 5 ? i : i - 5
  return {
    before,
    after,
    from,
    to,
    top: line.baseline - 298,
    bottom: line.baseline - 13,
    order,
    isFirst: i < 5,
    start: i < 5 ? 236 + order * 0.25 : 238 + order * 0.23,
    /** The letter is there, the box is gone. The fourth one has no letter and closes up. */
    end: letter === null ? 242 : line.shown[letter],
    recode: 238.7 + (i < 5 ? i * 0.4 : 2.1 + order * 0.4),
  }
})

const CODE_INK = '#33363d'
const flight = track([0, 0], [1, 0.46], [2, 0.71], [3, 0.83], [4, 0.91], [5, 0.96], [7, 1])
/** Up leads: a box jumps before it grows. */
const rise = track([235, 0], [236, 0.13], [237, 0.21], [238, 0.47], [239, 0.88], [240, 0.94], [242, 1])
const fall = track([237, 0], [238, 0.65], [239, 0.82], [240, 0.92], [241, 0.98], [243, 1])

const commaX = track([235, 1062], [237, 1070], [238, 1080], [239, 1090], [241, first.stops[4]])

/** The boxes jump out of the row, grow to the size of a letter and change their code on the way. */
export function BoxFlight() {
  const { accent } = useFilmStage()
  const boxes = useRef<SVGGElement>(null)
  const comma = useRef<SVGPathElement>(null)
  const changed = mixColors(accent, INKS.ink, 0.15)

  const root = usePart(231, 251, (frame) => {
    BOXES.forEach((box, i) => {
      const group = boxes.current?.children[i]
      write(group, { display: frame < box.end ? 'inline' : 'none' })
      if (!group || frame >= box.end) return
      const share = flight(frame - box.start)
      const up = box.isFirst ? rise(frame - box.order * 0.12 - (box.order ? 0.6 * (1 - between(frame, 236, 238)) : 0)) : fall(frame - box.order * 0.35)
      const left = lerp(ROW_LEFT[i], box.from, share)
      const width = lerp(BOX_WIDTH, box.to - box.from, share)
      const top = lerp(ROW_TOP, box.top, up)
      const height = lerp(BOX_HEIGHT, box.bottom - box.top, share)
      const [outline, zeros, before, after] = Array.from(group.children)
      writeEdges(outline, [left, top, left + width, top + height])
      const size = lerp(0.4, 1, share) * Math.min(1, width / 56)
      const transform = move(left + width / 2, top + height / 2, size)
      const isChanged = box.after !== '' && frame >= box.recode
      const fill = colorAt(frame, [[box.recode, changed], [box.recode + 1.7, changed], [box.recode + 2, CODE_INK]])
      write(zeros, { transform })
      write(before, { transform, display: isChanged ? 'none' : 'inline' })
      write(after, { transform, fill, display: isChanged ? 'inline' : 'none' })
    })
    write(comma.current, {
      transform: move(commaX(frame), lerp(575, first.baseline, rise(frame)), lerp(0.25, 1, flight(frame - 236))),
      display: frame < 240 ? 'inline' : 'none',
    })
  })

  return (
    <g ref={root} data-slot="film-box-flight">
      <g ref={boxes} fill={CODE_INK}>
        {BOXES.map(({ before, after }, i) => (
          <g key={i}>
            <rect fill="none" stroke={INKS.ink} strokeWidth={2.4} />
            <path d={monoPath('00', { size: 58, y: -14, align: 'middle' })} />
            <path d={monoPath(before, { size: 58, y: 58, align: 'middle' })} />
            <path d={monoPath(after, { size: 58, y: 58, align: 'middle' })} />
          </g>
        ))}
      </g>
      <path ref={comma} d={placePath(SANS_GLYPHS[','].path, 0, 0, GREETING_SIZE / 1000)} fill={INKS.ink} />
    </g>
  )
}
