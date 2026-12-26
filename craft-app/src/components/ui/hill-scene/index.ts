/*
 * The scene and its parts sheet. The three.js builders of the single assets are in `./assets`;
 * they are not exported here, so that a page without a scene never loads three.js.
 */
export {
  ASSET_VIEWS,
  CLOUD_ASSETS,
  HILL_ASSETS,
  HILL_LAYOUT,
  HILL_SCENE_ASSETS,
  HILL_THEMES,
  MOUNTAIN_ASSETS,
  THEME_ROLES,
  TREE_ASSETS,
} from './hill-scene.constants'
export type {
  AssetView,
  CloudName,
  HillAssetName,
  HillAssetsProps,
  HillName,
  HillPlacement,
  HillRole,
  HillSceneProps,
  HillTheme,
  HillThemeName,
  MountainName,
  TreeName,
} from './hill-scene.types'
export { without } from './hill-scene.utils'
export { HillAssets } from './HillAssets'
export { HillScene } from './HillScene'
