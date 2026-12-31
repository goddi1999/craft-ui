import { useRef } from 'react'

import { clamp } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { LEFT_LINES, RIGHT_LINES, type CodeLine } from '../hello-film.code'
import { CODE_ADVANCE, CODE_SIZE, INKS } from '../hello-film.constants'
import { camera, cameraTransform, rowY, sideRun, wallShare } from '../hello-film.motion'
import { boxPath, colorAt, lerp, monoPath, move, write } from '../hello-film.utils'

const TEXT = 'hello, world'
const EDGE = 366
const COLUMN = 2100
const REACH = 13
/** The side columns run up, so they need more rows below. */
const SIDE_ROWS = 34
/** The columns at the sides come with the zoom out, and are gone before the zoom in ends. */
const [SIDES_FROM, SIDES_TO] = [60, 184]
const FADE = [1, 0.46, 0.34, 0.26, 0.2]
const BOX_FADE = [0.8, 0.34, 0.28, 0.24, 0.2]

const letterX = (i: number) => (i - TEXT.length / 2) * CODE_ADVANCE
const isBox = (i: number) => TEXT[i] !== ',' && TEXT[i] !== ' '

/** The greeting with its first `count` letters lost: what is left of it, and the boxes that took over. */
const STEPS = Array.from({ length: TEXT.length + 1 }, (_, count) => {
  const letters = Array.from(TEXT, (letter, i) => (i < count && isBox(i) ? ' ' : letter)).join('')
  const boxes = Array.from(TEXT, (_, i) =>
    i < count && isBox(i) ? boxPath([letterX(i) + 8, -37, letterX(i) + 52, 37]) : '',
  ).join('')
  return { letters: monoPath(letters, { size: CODE_SIZE, x: letterX(0), y: 36 }), boxes }
})

/** `first` is the line beside the selected row as the wall appears. */
type Column = { x: number; lines?: readonly CodeLine[]; first: number; kept: readonly number[] }
/** `kept` rows stay readable in every column, and turn to the accent. */
const COLUMNS: readonly Column[] = [
  { x: 0, first: 0, kept: [-9, -7, 8, 11] },
  { x: -COLUMN, lines: LEFT_LINES, first: 15, kept: [-9, -5, -3, 0, 3, 6, 9, 12, 16] },
  { x: COLUMN, lines: RIGHT_LINES, first: 16, kept: [-9, -6, -2, 2, 5, 8, 11, 15] },
]

const ROWS = COLUMNS.flatMap(({ x, lines, first, kept }) =>
  Array.from({ length: lines ? SIDE_ROWS : REACH * 2 + 1 }, (_, i) => {
    const row = i - REACH
    const line = lines?.[(row + first) % lines.length]
    return {
      x,
      row,
      isSide: lines !== undefined,
      isKept: kept.includes(row),
      code: line
        ? monoPath(line[0], { size: CODE_SIZE, x: -EDGE, y: 36, align: 'end' }) +
          monoPath(line[1], { size: CODE_SIZE, x: EDGE, y: 36 })
        : '',
      /** When its letters begin to go: from the selected row outwards. */
      lost: lines ? 109.8 + Math.abs(row - 2.4) * 0.15 : 102 + Math.abs(row) * 0.45,
    }
  }),
)

const fade = (levels: readonly number[], row: number, frame: number, wall: number) =>
  lerp(levels[Math.min(4, Math.abs(row))], wall, wallShare(frame))

type GreetingRowsProps = {
  /** The columns left and right, which make it a wall. */
  sides?: boolean
}

/** The same greeting in every row. Letter by letter it breaks into the boxes of a missing font. */
export function GreetingRows({ sides = true }: GreetingRowsProps) {
  const { accent } = useFilmStage()
  const elements = useRef<(SVGGElement | null)[]>([])

  const root = usePart(0, 242, (frame, group) => {
    write(group, { transform: cameraTransform(frame) })
    const reach = 600 / camera(frame).scale
    ROWS.forEach(({ x, row, isSide, isKept, lost }, i) => {
      const element = elements.current[i]
      if (!element) return
      const y = rowY(isSide ? row - sideRun(frame) : row, frame)
      const isOn = isSide ? frame >= SIDES_FROM && frame < SIDES_TO : row !== 0 || frame < 115
      const isVisible = isOn && Math.abs(y) < reach
      element.style.display = isVisible ? '' : 'none'
      if (!isVisible) return
      write(element, { transform: move(x, y) })
      const step = STEPS[isKept ? 0 : clamp(Math.floor((frame - lost) / 0.36) + 1, 0, TEXT.length)]
      const turn = 128 + Math.abs(row) * 0.5
      write(element.children[0], {
        d: step.letters,
        fill: isKept ? colorAt(frame, [[turn, '#ffffff'], [turn + 3, accent]]) : '#ffffff',
        opacity: isSide ? 1 : fade(FADE, row, frame, 1),
      })
      write(element.children[1], {
        d: step.boxes,
        opacity: isSide ? 1 : fade(BOX_FADE, row, frame, 0.85),
      })
    })
  })

  return (
    <g ref={root} data-slot="film-greeting-rows">
      {ROWS.map(({ x, row, isSide, code }, i) =>
        isSide && !sides ? null : (
          <g key={`${x} ${row}`} ref={(element) => void (elements.current[i] = element)}>
            <path />
            <path fill="none" stroke={INKS.box} strokeWidth={3.4} />
            {code && <path d={code} fill={INKS.dimCode} />}
          </g>
        ),
      )}
    </g>
  )
}
