import type { Paint } from '../paint'
import { createHill } from './create-hill'

/** The slope that comes in from the right edge. */
export const createFrontRightHill = (paint: Paint) =>
  createHill(paint, {
    name: 'hill-front-right',
    tint: 0.15,
    span: [440, 860],
    ridge: [
      [-340, 520],
      [330, 432],
      [400, 413],
      [440, 402],
      [473, 391],
      [503, 381],
      [541, 366],
      [591, 347],
      [616, 334],
      [653, 315],
      [691, 300],
      [736, 293],
      [800, 298],
      [880, 322],
      [980, 345],
      [1076, 340],
    ],
  })
