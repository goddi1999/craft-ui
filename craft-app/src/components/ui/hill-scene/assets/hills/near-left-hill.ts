import type { Paint } from '../paint'
import { createHill } from './create-hill'

/** The low hill at the left edge. */
export const createNearLeftHill = (paint: Paint) =>
  createHill(paint, {
    name: 'hill-near-left',
    tint: 0.5,
    span: [-60, 190],
    ridge: [
      [-340, 240],
      [-180, 215],
      [-100, 217],
      [-40, 225],
      [0, 235],
      [25, 240],
      [50, 251],
      [75, 265],
      [89, 274],
      [110, 288],
      [140, 305],
      [200, 330],
      [1076, 420],
    ],
  })
