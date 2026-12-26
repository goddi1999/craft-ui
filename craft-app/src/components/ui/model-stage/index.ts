/*
 * What modelled objects share: the picture, the views and looks, and the props. The scene itself
 * is in `./stage` and needs three.js; a model's own `stage/` imports from there.
 */
export { ModelStage } from './ModelStage'
export { MODEL_LOOKS, MODEL_SHEET, MODEL_VIEWS, modelAngles } from './model-stage.constants'
export type {
  ModelAngle,
  ModelLook,
  ModelProps,
  ModelSplit,
  ModelStageHandle,
  ModelView,
  SingleView,
  SurfaceLook,
} from './model-stage.types'
