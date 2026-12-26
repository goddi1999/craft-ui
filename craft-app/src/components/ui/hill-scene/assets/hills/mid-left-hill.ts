import type { Paint } from '../paint'
import { createHill } from './create-hill'

/** The rounded hill on the left, half-way back, with a leaf-shaped band. */
export const createMidLeftHill = (paint: Paint) =>
  createHill(paint, {
    name: 'hill-mid-left',
    tint: 0.35,
    span: [40, 390],
    ridge: [
      [-340, 270],
      [-60, 262],
      [0, 252],
      [40, 247],
      [75, 236],
      [100, 217],
      [125, 199],
      [160, 183],
      [200, 175],
      [225, 174],
      [250, 178],
      [287, 192],
      [325, 210],
      [370, 226],
      [420, 250],
      [520, 290],
      [1076, 340],
    ],
    inlay: {
      role: 'band',
      shapes: [
        [
          [134, 279],
          [150, 260],
          [175, 246],
          [200, 239],
          [225, 236],
          [241, 238],
          [246, 250],
          [240, 266],
          [226, 287],
          [210, 304],
          [180, 308],
          [158, 301],
          [145, 291],
        ],
      ],
    },
  })
