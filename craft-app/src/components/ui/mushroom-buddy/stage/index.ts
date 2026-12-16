/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show a buddy
 * pay for it.
 */
export { createHead } from '../model/head'
export { createRig } from '../motion/rig'
export { createStage, type BuddyStage } from './create-stage'
export { createLighting } from './lighting'
export {
  createMaterials,
  createUniforms,
  mixPalette,
  paletteOf,
  type BuddyPalette,
} from './materials'
