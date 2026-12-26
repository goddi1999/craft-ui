/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show a buddy
 * pay for it.
 */
export { createBuddy } from '../model/buddy'
export type { EyeShape, MouthShape } from '../model/face'
export { createHead } from '../model/head'
export { BODY, type BodyPose } from '../motion/expressions'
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
