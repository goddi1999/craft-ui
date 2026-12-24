/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show the
 * clock pay for it. `createClock` and `createMaterials` put it into another scene.
 */
export { createClock, type ClockModel } from '../model/alarm-clock'
export { createStage, type ClockStage } from './create-stage'
export { createMaterials, type Materials } from './materials'
