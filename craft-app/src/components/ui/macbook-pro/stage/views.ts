import { type Dimensions, deckHeight, LID_GAP, PORT_HEIGHT } from '../geometry/dimensions'
import type { MacBookView } from '../macbook-pro.types'

type Point = readonly [x: number, y: number, z: number]

export type ViewSpec = {
  /** Degrees round the notebook from the front, and above the table. */
  turn: number
  lift: number
  /** 1 shows the whole open notebook; 2 is twice as close. */
  zoom: number
  /** Degrees the lid is open. */
  lid: number
  /** How much of the studio light is on. At 0 the display is the only light in the room. */
  studio: number
  /** How far the display and the light under the keys are on. @default 1 */
  screen?: number
  keys?: number
  /** What the camera looks at. `onLid` is a point on the display side of the lid, as it stands. */
  focus: (d: Dimensions, onLid: (x: number, fromHinge: number) => Point) => Point
}

/** The angles of the reference pictures. */
export const VIEWS: Record<MacBookView, ViewSpec> = {
  hero: {
    turn: 0,
    lift: 20,
    zoom: 1.2,
    lid: 104,
    studio: 0,
    focus: (d) => [0, d.depth * 0.42, -d.depth * 0.12],
  },
  'ports-right': {
    turn: 64,
    lift: 5,
    zoom: 4.2,
    lid: 100,
    studio: 0.7,
    focus: (d) => [d.width / 2, PORT_HEIGHT + 9, -d.depth / 2 + 54],
  },
  display: {
    turn: -20,
    lift: -6,
    zoom: 2.8,
    lid: 100,
    studio: 0,
    focus: (d, onLid) => onLid(8, d.depth - 34),
  },
  closing: {
    turn: 0,
    lift: 10,
    zoom: 1.3,
    lid: 13,
    studio: 0.25,
    focus: (d) => [0, d.height, d.depth * 0.12],
  },
  lid: {
    turn: 152,
    lift: 30,
    zoom: 1.1,
    lid: 58,
    studio: 0.7,
    focus: (d) => [0, d.depth * 0.22, -d.depth * 0.1],
  },
  'ports-left': {
    turn: -64,
    lift: 5,
    zoom: 4.2,
    lid: 100,
    studio: 0.7,
    focus: (d) => [-d.width / 2, PORT_HEIGHT + 9, -d.depth / 2 + 54],
  },
  keyboard: {
    turn: 0,
    lift: 82,
    zoom: 1.1,
    lid: 96,
    studio: 0.12,
    focus: (d) => [0, deckHeight(d), -d.depth * 0.14],
  },
  size: {
    turn: 30,
    lift: 38,
    zoom: 1.15,
    lid: 0,
    studio: 0.75,
    focus: (d) => [0, d.height / 2, d.depth * 0.06],
  },
}

/** Where a point on the inner side of the lid is in the room, for a lid open by `degrees`. */
export function onLid(d: Dimensions, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  return (x: number, fromHinge: number): Point => [
    x,
    deckHeight(d) + LID_GAP + Math.sin(angle) * fromHinge,
    -d.depth / 2 + Math.cos(angle) * fromHinge,
  ]
}
