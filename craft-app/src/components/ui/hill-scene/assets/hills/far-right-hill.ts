import type { Paint } from '../paint'
import { createHill } from './create-hill'

/** The highest ridge, at the back on the right, with a piece of the crown's colour in its slope. */
export const createFarRightHill = (paint: Paint) =>
  createHill(paint, {
    name: 'hill-far-right',
    tint: 0.1,
    span: [400, 800],
    ridge: [
      [-340, 215],
      [-200, 190],
      [-60, 205],
      [200, 205],
      [330, 196],
      [370, 189],
      [416, 180],
      [456, 160],
      [496, 140],
      [526, 115],
      [556, 97],
      [591, 82],
      [628, 73],
      [666, 69],
      [700, 69],
      [736, 74],
      [800, 92],
      [880, 128],
      [980, 165],
      [1076, 150],
    ],
    inlay: {
      role: 'patch',
      shapes: [
        [
          [560, 172],
          [591, 151],
          [631, 132],
          [660, 121],
          [691, 115],
          [712, 112],
          [728, 107],
          [750, 96],
          [790, 100],
          [810, 130],
          [770, 152],
          [736, 166],
          [720, 180],
          [700, 205],
          [570, 205],
        ],
      ],
    },
  })
