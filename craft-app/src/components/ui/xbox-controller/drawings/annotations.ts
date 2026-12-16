import type { DrawingView } from '../xbox-controller.types'
import type { XboxPartId } from '../geometry/parts-list'

type Point = readonly [x: number, y: number]

/** A dimension line. It runs along one side of the drawing and reads its own length. */
export type Measure = {
  side: 'top' | 'bottom' | 'left' | 'right'
  /** How many rows away from the drawing. */
  level: number
  from: Point
  to: Point
  round?: boolean
}

/** A label, with a line to the spot it names when `to` is given; otherwise it sits on the spot. */
export type Note = { text: string; at: Point; to?: Point; anchor?: 'start' | 'end' }

type ViewInfo = {
  title: string
  /** Height of the lettering and width of an outline, in mm of the drawing. */
  text: number
  pen: number
  measures?: readonly Measure[]
  notes?: readonly Note[]
}

const WHOLE = { text: 4.8, pen: 0.46 } as const
const DETAIL = { text: 1.9, pen: 0.19 } as const

/** Everything written around the drawings, in mm with y pointing down. */
export const VIEW_INFO: Record<DrawingView, ViewInfo> = {
  front: {
    title: 'Front view',
    text: 2.7,
    pen: 0.3,
    measures: [
      { side: 'bottom', level: 1, from: [-39.5, -17.4], to: [39.5, -17.4] },
      { side: 'bottom', level: 2, from: [-76.5, 35.5], to: [76.5, 35.5] },
      { side: 'left', level: 1, from: [-40, -45.7], to: [-62, 56.4] },
    ],
    notes: [
      { text: 'View', at: [-11, -17.4], to: [-15, -56], anchor: 'end' },
      { text: 'Guide', at: [0, -33.2], to: [4, -61], anchor: 'start' },
      { text: 'Menu', at: [11, -17.4], to: [15, -54], anchor: 'start' },
      { text: 'Left stick', at: [-39.5, -17.4], to: [-90, -34], anchor: 'end' },
      { text: 'D-pad', at: [-20.3, 6.8], to: [-90, 14], anchor: 'end' },
      { text: 'A · B · X · Y', at: [49.9, -17.4], to: [84, -34], anchor: 'start' },
      { text: 'Right stick', at: [20.3, 5], to: [84, 14], anchor: 'start' },
    ],
  },
  rear: {
    ...WHOLE,
    title: 'Rear view',
    measures: [
      { side: 'top', level: 1, from: [-24, -25], to: [24, -25] },
      { side: 'bottom', level: 1, from: [-76.5, 35.5], to: [76.5, 35.5] },
      { side: 'right', level: 1, from: [40, -45.7], to: [62, 56.4] },
    ],
    notes: [
      { text: 'RT', at: [-43, -30] },
      { text: 'LT', at: [43, -30] },
      { text: 'Battery', at: [0, 2] },
    ],
  },
  top: {
    ...WHOLE,
    title: 'Top view',
    measures: [
      { side: 'top', level: 1, from: [-76.5, 12], to: [76.5, 12] },
      { side: 'left', level: 1, from: [-42, -36.8], to: [-39.5, 26.7] },
    ],
    notes: [
      { text: 'LT', at: [-42, -24] },
      { text: 'RT', at: [42, -24] },
      { text: 'LB', at: [-38, -6.4] },
      { text: 'RB', at: [38, -6.4] },
      { text: 'USB', at: [0, -6.4], to: [6, -26], anchor: 'start' },
    ],
  },
  bottom: {
    ...WHOLE,
    title: 'Bottom view',
    measures: [
      { side: 'top', level: 1, from: [-39.5, -26], to: [20.3, -26] },
      { side: 'left', level: 1, from: [-39.5, -26.7], to: [-42, 36.8] },
    ],
    notes: [
      { text: 'Port', at: [0, 5], to: [-6, 28], anchor: 'end' },
      { text: 'Audio', at: [17, 5], to: [6, 36], anchor: 'start' },
    ],
  },
  left: {
    ...WHOLE,
    title: 'Left side',
    measures: [
      { side: 'bottom', level: 1, from: [-36.8, -19], to: [26.7, -17] },
      { side: 'left', level: 1, from: [-6, -45.7], to: [-18, 56.4] },
    ],
  },
  right: {
    ...WHOLE,
    title: 'Right side',
    measures: [
      { side: 'bottom', level: 1, from: [-26.7, -17], to: [36.8, -19] },
      { side: 'right', level: 1, from: [6, -45.7], to: [18, 56.4] },
    ],
  },
  stick: {
    ...DETAIL,
    title: 'Analog stick',
    measures: [
      { side: 'bottom', level: 1, from: [12.2, 5], to: [28.4, 5], round: true },
      { side: 'top', level: 1, from: [14.2, 5], to: [26.4, 5], round: true },
    ],
  },
  'stick-side': {
    ...DETAIL,
    title: 'Stick, side',
    measures: [
      { side: 'bottom', level: 1, from: [12.2, -23], to: [28.4, -23] },
      { side: 'right', level: 1, from: [27.4, -26.7], to: [26.9, -12.7] },
    ],
  },
  dpad: {
    ...DETAIL,
    title: 'Directional pad',
    measures: [
      { side: 'top', level: 1, from: [-24, -3], to: [-16.6, -3] },
      { side: 'bottom', level: 1, from: [-30.7, 7], to: [-9.9, 7] },
    ],
  },
  buttons: {
    ...DETAIL,
    title: 'Action buttons',
    measures: [
      { side: 'bottom', level: 1, from: [34.1, -7], to: [44.9, -7], round: true },
      { side: 'top', level: 1, from: [29.1, -17.4], to: [49.9, -17.4] },
    ],
  },
  guide: {
    ...DETAIL,
    title: 'Guide, view, menu',
    measures: [
      { side: 'top', level: 1, from: [-6.2, -33], to: [6.2, -33], round: true },
      { side: 'bottom', level: 1, from: [-11, -17.4], to: [11, -17.4] },
    ],
  },
  trigger: {
    ...DETAIL,
    title: 'Bumper and trigger',
    measures: [
      { side: 'right', level: 1, from: [6, -45.7], to: [36, -17.4] },
      { side: 'bottom', level: 1, from: [-0.2, -38], to: [36.9, -22] },
    ],
    notes: [
      { text: 'RB', at: [6.8, -38.6] },
      { text: 'RT', at: [20.6, -35.6] },
    ],
  },
  exploded: { text: 5, pen: 0.42, title: 'Exploded view' },
}

/** The parts list, in the order of the numbers on the exploded view. */
export const PARTS_LIST: readonly { id: XboxPartId; count: number; material: string }[] = [
  { id: 'sticks', count: 2, material: 'TPE on POM' },
  { id: 'dpad', count: 1, material: 'ABS, gloss' },
  { id: 'buttons', count: 4, material: 'PMMA, clear' },
  { id: 'guide', count: 1, material: 'ABS, metallized' },
  { id: 'menu', count: 2, material: 'ABS' },
  { id: 'front-shell', count: 1, material: 'ABS, matte' },
  { id: 'bumpers', count: 1, material: 'ABS, gloss' },
  { id: 'triggers', count: 2, material: 'ABS' },
  { id: 'board', count: 1, material: 'FR-4' },
  { id: 'motors', count: 2, material: 'Steel' },
  { id: 'back-shell', count: 1, material: 'ABS, textured' },
  { id: 'battery', count: 2, material: 'AA, 1.5 V' },
  { id: 'door', count: 1, material: 'ABS' },
]
