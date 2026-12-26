import type { Paint } from '../paint'
import { createCloud } from './create-cloud'

/** The broadest, with two large balls side by side in front. */
export const createWideCloud = (paint: Paint) =>
  createCloud(paint, {
    name: 'cloud-wide',
    fluff: 1.7,
    puffs: [
      [-68, -2, 0, 30],
      [-46, 18, -4, 28],
      [4, 26, -8, 34],
      [44, 16, -4, 32],
      [70, -10, 0, 28],
      [-27, -6, 20, 32],
      [30, -4, 20, 31],
      [-44, -20, 4, 24],
      [40, -20, 4, 26],
      [0, -18, 10, 25],
    ],
  })
