import type { Paint } from '../paint'
import { createCloud } from './create-cloud'

/** Tall and round, with one ball in front. */
export const createRoundCloud = (paint: Paint) =>
  createCloud(paint, {
    name: 'cloud-round',
    fluff: 1.7,
    puffs: [
      [-46, -10, 0, 28],
      [-26, 16, -4, 30],
      [10, 20, -6, 32],
      [36, -2, 0, 34],
      [43, -21, 2, 23],
      [-8, 4, 18, 27],
      [0, -20, 14, 26],
      [24, -19, 16, 25],
      [-28, -21, 10, 24],
    ],
  })
