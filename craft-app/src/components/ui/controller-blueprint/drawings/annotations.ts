import type { DrawingView } from '../controller-blueprint.types'
import type { ControllerPartId } from '../geometry/parts-list'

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

const WHOLE = { text: 3.5, pen: 0.36 } as const
const DETAIL = { text: 1.9, pen: 0.2 } as const

/** Everything written around the drawings, in mm with y pointing down. */
export const VIEW_INFO: Record<DrawingView, ViewInfo> = {
  front: {
    ...WHOLE,
    title: 'Front view',
    measures: [
      { side: 'top', level: 1, from: [-31.2, -44], to: [31.2, -44] },
      { side: 'bottom', level: 1, from: [-80, 29], to: [80, 29] },
      { side: 'left', level: 1, from: [-45, -48.6], to: [-67, 54.5] },
      { side: 'right', level: 1, from: [59, -40.8], to: [66, 54] },
    ],
    notes: [
      { text: 'Mute', at: [0, 10.4], to: [5, 24], anchor: 'start' },
      { text: 'Home', at: [0, 1.6], to: [-5, 32], anchor: 'end' },
    ],
  },
  rear: {
    ...WHOLE,
    title: 'Rear view',
    measures: [
      { side: 'top', level: 1, from: [-49.2, -36], to: [49.2, -36] },
      { side: 'bottom', level: 1, from: [-80, 29], to: [80, 29] },
      { side: 'left', level: 1, from: [-45, -48.6], to: [-67, 54.5] },
    ],
    notes: [
      { text: 'R2', at: [-49.2, -35] },
      { text: 'L2', at: [49.2, -35] },
      { text: '4 × screw', at: [-35.4, 8.6], to: [-18, 26], anchor: 'start' },
      { text: 'Soft grip', at: [50, 18], to: [16, 36], anchor: 'end' },
    ],
  },
  top: {
    ...WHOLE,
    title: 'Top view',
    measures: [
      { side: 'top', level: 1, from: [-49.2, -33], to: [49.2, -33] },
      { side: 'top', level: 2, from: [-80, -17], to: [80, -17] },
      { side: 'left', level: 1, from: [-66, -37.2], to: [-34, 26.7] },
    ],
    notes: [
      { text: 'R2', at: [49.2, -22] },
      { text: 'L2', at: [-49.2, -22] },
      { text: 'R1', at: [49.2, -5.4] },
      { text: 'L1', at: [-49.2, -5.4] },
      { text: 'USB-C', at: [0, -9.1], to: [8, -28], anchor: 'start' },
      { text: 'Touch pad', at: [0, 10], to: [-13.5, 21], anchor: 'start' },
    ],
  },
  bottom: {
    ...WHOLE,
    title: 'Bottom view',
    measures: [
      { side: 'top', level: 1, from: [-25.7, -24], to: [25.7, -24] },
      { side: 'bottom', level: 1, from: [-80, 20], to: [80, 20] },
      { side: 'right', level: 1, from: [36, -26.7], to: [66, 37.2] },
    ],
    notes: [
      { text: 'Dock contacts', at: [0, -0.4], to: [-3, 26], anchor: 'end' },
      { text: 'Headset jack', at: [9.4, -0.4], to: [4, 33], anchor: 'start' },
    ],
  },
  left: {
    ...WHOLE,
    title: 'Left side',
    measures: [
      { side: 'bottom', level: 1, from: [-37.2, 40], to: [26.7, 8] },
      { side: 'left', level: 1, from: [-8, -48.6], to: [-30, 54.5] },
    ],
    notes: [
      { text: 'L1', at: [-4.4, -43.2] },
      { text: 'L2', at: [-19, -38] },
    ],
  },
  right: {
    ...WHOLE,
    title: 'Right side',
    measures: [
      { side: 'bottom', level: 1, from: [-26.7, 8], to: [37.2, 40] },
      { side: 'right', level: 1, from: [8, -48.6], to: [30, 54.5] },
    ],
    notes: [
      { text: 'R1', at: [4.4, -43.2] },
      { text: 'R2', at: [19, -38] },
    ],
  },
  stick: {
    ...DETAIL,
    title: 'Analog stick',
    measures: [
      { side: 'top', level: 1, from: [17, 1.3], to: [34.4, 1.3], round: true },
      { side: 'bottom', level: 1, from: [11.6, 1.3], to: [39.8, 1.3], round: true },
    ],
  },
  'stick-side': {
    ...DETAIL,
    title: 'Stick, side',
    measures: [
      { side: 'right', level: 1, from: [33.5, -26.7], to: [38, -16.3] },
      { side: 'bottom', level: 1, from: [11.6, -5], to: [39.8, -5] },
    ],
  },
  dpad: {
    ...DETAIL,
    title: 'Directional buttons',
    measures: [
      { side: 'top', level: 1, from: [-54.9, -31], to: [-44.3, -31] },
      { side: 'bottom', level: 1, from: [-63.2, -17], to: [-36, -17] },
    ],
  },
  buttons: {
    ...DETAIL,
    title: 'Action buttons',
    measures: [
      { side: 'bottom', level: 1, from: [45, -9], to: [56.2, -9], round: true },
      { side: 'top', level: 1, from: [39.4, -20.2], to: [61.8, -20.2] },
    ],
  },
  trigger: {
    ...DETAIL,
    title: 'Bumper and trigger',
    measures: [
      { side: 'right', level: 1, from: [8, -48.6], to: [32.4, -25.6] },
      { side: 'bottom', level: 1, from: [-0.3, -44], to: [33.2, -27] },
    ],
    notes: [
      { text: 'R1', at: [6.6, -41.8] },
      { text: 'R2', at: [20.4, -38.4] },
    ],
  },
  touchpad: {
    ...DETAIL,
    title: 'Touch pad',
    measures: [
      { side: 'top', level: 1, from: [-32, -43], to: [32, -43] },
      { side: 'right', level: 1, from: [14, -45], to: [22, -14.2] },
    ],
  },
  exploded: { text: 4.4, pen: 0.42, title: 'Exploded view' },
}

/** The parts list, in the order of the numbers on the exploded view. */
export const PARTS_LIST: readonly { id: ControllerPartId; count: number; material: string }[] = [
  { id: 'front-shell', count: 1, material: 'ABS, two-tone' },
  { id: 'touchpad', count: 1, material: 'ABS, capacitive' },
  { id: 'dpad', count: 4, material: 'ABS' },
  { id: 'buttons', count: 4, material: 'PMMA, clear' },
  { id: 'sticks', count: 2, material: 'TPE on POM' },
  { id: 'pills', count: 2, material: 'ABS' },
  { id: 'centre', count: 2, material: 'ABS' },
  { id: 'bumpers', count: 2, material: 'ABS' },
  { id: 'triggers', count: 2, material: 'ABS, textured' },
  { id: 'board', count: 1, material: 'FR-4' },
  { id: 'battery', count: 1, material: 'Li-ion' },
  { id: 'haptics', count: 2, material: 'Voice coil' },
  { id: 'back-shell', count: 1, material: 'ABS, textured' },
]
