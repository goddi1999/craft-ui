/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show the
 * controller pay for it. `createController` and `createMaterials` put it into another scene.
 */
export { createController, type ControllerModel } from '../model/game-controller'
export { createStage, type ControllerStage } from './create-stage'
export { createMaterials, type Materials } from './materials'
