/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show the
 * headphones pay for it. `createHeadphones` and `createMaterials` put them into another scene.
 */
export { createHeadphones, type HeadphoneModel } from '../model/headphones'
export { createStage, type HeadphoneStage } from './create-stage'
export { createMaterials, type Materials } from './materials'
