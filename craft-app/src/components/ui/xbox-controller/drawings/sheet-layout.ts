import type { DrawingView } from '../xbox-controller.types'
import { VIEW_INFO } from './annotations'
import { type Frame, frameOf } from './layout'
import { VIEWS } from './views.data'

export const SHEET = { width: 1900, height: 1640, margin: 24, border: 44 } as const

type Placed = { view: DrawingView; scale: number; x: number; y: number }

const SIDE = 2.2
/** Pixels of the sheet per mm on the front view; the scale bar below it uses the same. */
export const FRONT_SCALE = 4.5
/** Room for the title under a drawing. */
const TITLE = 26

/** Where the middle of every drawing stands on the sheet, in its order of appearance. */
export const PLACES: readonly Placed[] = [
  { view: 'front', scale: FRONT_SCALE, x: 950, y: 496 },
  { view: 'top', scale: SIDE, x: 258, y: 218 },
  { view: 'left', scale: SIDE, x: 258, y: 498 },
  { view: 'bottom', scale: SIDE, x: 258, y: 808 },
  { view: 'rear', scale: SIDE, x: 1636, y: 258 },
  { view: 'right', scale: SIDE, x: 1636, y: 592 },
  { view: 'dpad', scale: 6.4, x: 176, y: 1112 },
  { view: 'stick', scale: 7, x: 446, y: 1112 },
  { view: 'stick-side', scale: 7, x: 706, y: 1112 },
  { view: 'buttons', scale: 5, x: 176, y: 1424 },
  { view: 'guide', scale: 5.4, x: 446, y: 1424 },
  { view: 'trigger', scale: 5.2, x: 706, y: 1424 },
  { view: 'exploded', scale: 2.08, x: 1136, y: 1268 },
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
