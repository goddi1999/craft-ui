import type { ModelAngle, SingleView } from './model-stage.types'

/** Three quarters, straight on from three sides, or all four on one model sheet. */
export const MODEL_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Painted, plain clay, the clay with its mesh drawn on, or the three side by side. */
export const MODEL_LOOKS = ['colour', 'clay', 'wire', 'split'] as const

/** The model sheet's four pictures, row by row. */
export const MODEL_SHEET = ['front', 'side', 'back', 'angle'] as const

/** Where the camera stands for each single view, in degrees. Only three quarters is a choice. */
export const modelAngles = (angle: ModelAngle): Record<SingleView, ModelAngle> => ({
  angle,
  front: { turn: 0, lift: 0 },
  side: { turn: 90, lift: 0 },
  back: { turn: 180, lift: 0 },
})
