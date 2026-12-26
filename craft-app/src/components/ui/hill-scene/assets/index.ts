/*
 * Every thing in the scene, each with a builder of its own. Use them in your own three.js scene:
 *
 *   const paint = createPaint(HILL_THEMES.meadow)
 *   const tree = createKnitTree(paint)
 *   scene.add(tree.object)
 *
 * This needs three.js, so import it only where a scene is built.
 */
import type { CloudName, HillName, MountainName, TreeName } from '../hill-scene.types'
import * as clouds from './clouds'
import * as hills from './hills'
import type { HillObject } from './hills'
import * as mountains from './mountains'
import type { Paint } from './paint'
import * as trees from './trees'
import type { HillAsset } from './types'

export * from './clouds'
export * from './hills'
export * from './mountains'
export * from './trees'
export { createPaint, type Paint } from './paint'
export type { HillAsset } from './types'

export const HILL_BUILDERS: Record<HillName, (paint: Paint) => HillObject> = {
  'hill-far-right': hills.createFarRightHill,
  'hill-far-left': hills.createFarLeftHill,
  'hill-mid-left': hills.createMidLeftHill,
  'hill-mid-right': hills.createMidRightHill,
  'hill-near-left': hills.createNearLeftHill,
  'hill-centre': hills.createCentreHill,
  'hill-front-right': hills.createFrontRightHill,
  'hill-front-left': hills.createFrontLeftHill,
}

export const PROP_BUILDERS: Record<
  MountainName | TreeName | CloudName,
  (paint: Paint) => HillAsset
> = {
  'mountain-rolling': mountains.createRollingMountain,
  'tree-smooth': trees.createSmoothTree,
  'tree-knit': trees.createKnitTree,
  'cloud-round': clouds.createRoundCloud,
  'cloud-long': clouds.createLongCloud,
  'cloud-wide': clouds.createWideCloud,
  'cloud-puff': clouds.createPuffCloud,
}
