import type { DrawingView } from '../controller-blueprint.types'
import { type Measure, PARTS_LIST, VIEW_INFO } from './annotations'
import { PART_ANCHORS, VIEWS } from './views.data'

/** Width of one letter of the monospaced lettering, against its height. */
const LETTER = 0.64
/** Distance between two rows of dimension lines, in letter heights. */
export const ROW = 2.4

export type Frame = { x: number; y: number; width: number; height: number }

export const textWidth = (text: string, size: number) => text.length * size * LETTER

/** Where a dimension line runs: one fixed coordinate on its side of the drawing. */
export function measureAt(view: DrawingView, { side, level }: Pick<Measure, 'side' | 'level'>) {
  const [x, y, width, height] = VIEWS[view].box
  const off = level * ROW * VIEW_INFO[view].text
  return { top: y - off, left: x - off, bottom: y + height + off, right: x + width + off }[side]
}

const BALLOON_GAP = 18

/** The numbers of the exploded view stand in two columns, in the order of the parts they point at. */
export const BALLOONS = (() => {
  const [x, y, width, height] = VIEWS.exploded.box
  const all = PARTS_LIST.map(({ id }, i) => ({ number: i + 1, id, at: PART_ANCHORS[id] }))
  const byX = all.toSorted((a, b) => a.at[0] - b.at[0])
  const half = Math.floor(all.length / 2)
  return [byX.slice(0, half), byX.slice(half)].flatMap((column, side) =>
    column
      .toSorted((a, b) => a.at[1] - b.at[1])
      .map((balloon, i) => ({
        ...balloon,
        x: side ? x + width + BALLOON_GAP : x - BALLOON_GAP,
        y: y + ((i + 0.5) / column.length) * height,
      })),
  )
})()

/** The drawing with everything that is written around it, in mm. */
export function frameOf(view: DrawingView, annotated: boolean): Frame {
  const { text, pen, measures = [], notes = [] } = VIEW_INFO[view]
  const [x, y, width, height] = VIEWS[view].box
  const edge = { left: x - pen, top: y - pen, right: x + width + pen, bottom: y + height + pen }
  const reach = (left: number, top: number, right = left, bottom = top) => {
    edge.left = Math.min(edge.left, left)
    edge.top = Math.min(edge.top, top)
    edge.right = Math.max(edge.right, right)
    edge.bottom = Math.max(edge.bottom, bottom)
  }
  if (annotated) {
    for (const measure of measures) {
      const at = measureAt(view, measure)
      if (measure.side === 'top' || measure.side === 'bottom')
        reach(x, at - text * 1.5, x, at + text * 0.5)
      else reach(at - text * 1.5, y, at + text * 0.5, y)
    }
    for (const note of notes) {
      const [nx, ny] = note.to ?? note.at
      const long = textWidth(note.text, text) + text
      reach(
        nx - (note.anchor === 'end' ? long : 0),
        ny - text,
        nx + (note.anchor === 'start' ? long : 0),
        ny + text,
      )
    }
    if (view === 'exploded')
      for (const balloon of BALLOONS)
        reach(balloon.x - text, balloon.y - text, balloon.x + text, balloon.y + text)
  }
  return {
    x: edge.left,
    y: edge.top,
    width: edge.right - edge.left,
    height: edge.bottom - edge.top,
  }
}

const split = (path: string) => path.split(/(?=M)/)
const cache = new Map<DrawingView, { outline: string[]; edges: string[] }>()

/** The lines of a view one by one, so that each can be drawn in from its own start. */
export function linesOf(view: DrawingView) {
  let lines = cache.get(view)
  if (!lines) {
    lines = { outline: split(VIEWS[view].outline), edges: split(VIEWS[view].edges) }
    cache.set(view, lines)
  }
  return lines
}
