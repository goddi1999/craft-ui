import type { Paint } from '../paint'
import { createCloud } from './create-cloud'

/** A small tuft on its own. */
export const createPuffCloud = (paint: Paint) =>
  createCloud(paint, {
    name: 'cloud-puff',
    fluff: 0.8,
    melt: 3.5,
    puffs: [
      [-10, -2, 0, 11],
      [1, 1, 2, 12.5],
      [13, -4, 0, 8.5],
    ],
  })
