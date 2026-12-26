import type { Paint } from '../paint'
import { createHill } from './create-hill'

/** The plain dome in the middle. */
export const createCentreHill = (paint: Paint) =>
  createHill(paint, {
    name: 'hill-centre',
    tint: 0.2,
    span: [270, 690],
    ridge: [
      [-340, 420],
      [180, 335],
      [240, 317],
      [270, 308],
      [300, 297],
      [337, 280],
      [366, 265],
      [391, 251],
      [416, 242],
      [453, 236],
      [478, 235],
      [511, 242],
      [541, 253],
      [578, 271],
      [616, 293],
      [641, 302],
      [673, 308],
      [736, 315],
      [1076, 350],
    ],
  })
