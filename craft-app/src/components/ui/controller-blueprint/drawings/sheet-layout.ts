import type { DrawingView } from '../controller-blueprint.types'
import { VIEW_INFO } from './annotations'
import { type Frame, frameOf } from './layout'
import { VIEWS } from './views.data'

export const SHEET = { width: 1200, height: 2134, margin: 24, border: 44 } as const

type Placed = { view: DrawingView; scale: number; x: number; y: number }

const WHOLE = 2.95
const DETAIL = 5.2
/** Room for the title under a drawing. */
const TITLE = 26

/** Where the middle of every drawing stands on the sheet, in its order of appearance. */
export const PLACES: readonly Placed[] = [
  { view: 'top', scale: WHOLE, x: 600, y: 272 },
  { view: 'front', scale: WHOLE, x: 600, y: 650 },
  { view: 'left', scale: WHOLE, x: 192, y: 650 },
  { view: 'right', scale: WHOLE, x: 1008, y: 650 },
  { view: 'rear', scale: WHOLE, x: 334, y: 1064 },
  { view: 'bottom', scale: WHOLE, x: 846, y: 1064 },
  { view: 'dpad', scale: DETAIL, x: 154, y: 1436 },
  { view: 'buttons', scale: 4.4, x: 344, y: 1436 },
  { view: 'stick', scale: DETAIL, x: 546, y: 1436 },
  { view: 'stick-side', scale: DETAIL, x: 746, y: 1436 },
  { view: 'trigger', scale: DETAIL, x: 988, y: 1436 },
  { view: 'exploded', scale: 2.25, x: 396, y: 1836 },
]

/** What moves a drawing from its own millimetres to its place. */
export function placeTransform({ view, scale, x, y }: Placed) {
  const [left, top, width, height] = VIEWS[view].box
  return `translate(${x - (left + width / 2) * scale} ${y - (top + height / 2) * scale}) scale(${scale})`
}

/** The part of the sheet a drawing takes up, with its notes and title. */
export function placeFrame({ view, scale, x, y }: Placed): Frame {
  const [left, top, width, height] = VIEWS[view].box
  const frame = frameOf(view, true)
  const pad = 12
  return {
    x: x + (frame.x - left - width / 2) * scale - pad,
    y: y + (frame.y - top - height / 2) * scale - pad,
    width: frame.width * scale + pad * 2,
    height: frame.height * scale + pad * 2 + TITLE,
  }
}

/** Middle of the title under a drawing; the titles in one row stay level. */
export const titleAt = (place: Placed) => {
  const row = PLACES.filter(({ y }) => y === place.y).map(placeFrame)
  return Math.max(...row.map((frame) => frame.y + frame.height)) - 18
}

export const titleOf = (view: DrawingView) => VIEW_INFO[view].title
