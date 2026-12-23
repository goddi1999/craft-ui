/*
 * Everything here needs three.js. Load it with `import()`, so that only pages that show a stool
 * pay for it. `createStool` and `createWood` put a stool into another scene.
 */
export { createStool, type Stool, type StoolSize } from '../model/stool'
export { createStage, type StoolStage } from './create-stage'
export { createWood, type Wood } from './wood'
