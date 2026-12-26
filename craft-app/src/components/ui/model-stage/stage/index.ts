/*
 * Everything here needs three.js. A model's own `stage/` imports it, and the model's component
 * loads that with `import()`, so that only pages that show a model pay for three.js.
 */
export { createFinishMaterials, type FinishMaterials } from './create-finish-materials'
export { createModelStage, type StageMove } from './create-model-stage'
export { createParts, type PartMaterials, type StageModel } from './create-parts'
export { createQuadLines } from './quad-lines'
export {
  easeIn,
  easeInOut,
  easeOut,
  numbers,
  overshoot,
  ring,
  smooth,
  span,
  times,
  turns,
  vectors,
} from './clip-tools'
