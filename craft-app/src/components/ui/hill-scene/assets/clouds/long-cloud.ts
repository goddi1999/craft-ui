import type { Paint } from '../paint'
import { createCloud } from './create-cloud'

/** The cloud of the product sheet: a high back, two shoulders, two ends and two balls in front. */
export const createLongCloud = (paint: Paint) =>
  createCloud(paint, {
    name: 'cloud-long',
    fluff: 1.7,
    puffs: [
      [2, 14, -3, 34],
      [-40, 11, -4, 25],
      [42, 9, -2, 23],
      [-66, -17, 0, 25],
      [65, -16, 2, 25],
      [-25, -11, 12, 33],
      [28, -18, 16, 26],
      [0, -20, -8, 24],
    ],
  })
