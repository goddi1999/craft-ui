import type { ComponentProps, ReactNode } from 'react'

import type {
  ASSET_VIEWS,
  CLOUD_ASSETS,
  HILL_ASSETS,
  HILL_THEMES,
  MOUNTAIN_ASSETS,
  THEME_ROLES,
  TREE_ASSETS,
} from './hill-scene.constants'

export type HillThemeName = keyof typeof HILL_THEMES
export type HillRole = (typeof THEME_ROLES)[number]
/** One colour per role, as `#rrggbb`. */
export type HillTheme = Readonly<Record<HillRole, string>>

export type HillName = (typeof HILL_ASSETS)[number]
export type MountainName = (typeof MOUNTAIN_ASSETS)[number]
export type TreeName = (typeof TREE_ASSETS)[number]
export type CloudName = (typeof CLOUD_ASSETS)[number]
export type HillAssetName = HillName | MountainName | TreeName | CloudName
export type AssetView = (typeof ASSET_VIEWS)[number]

/**
 * Where one asset stands. All positions are in the picture's own units: 736 wide and 416 high,
 * counted from its top left corner. What lies outside shows in wider or taller boxes.
 */
export type HillPlacement =
  /** A hill is drawn where it belongs; `x` and `y` shift it. A higher `depth` is nearer. */
  | { asset: HillName; depth: number; x?: number; y?: number }
  /** The foot of a tree. It moves with its hill; `behind` puts it on the far side of the ridge. */
  | { asset: TreeName; on: HillName; x: number; y: number; scale?: number; behind?: boolean }
  /** The middle of a cloud. `rise` is its share of the extra sky in a tall box. */
  | { asset: CloudName; x: number; y: number; scale?: number; rise?: number }

export type HillSceneProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** A named theme, or your own colours by role. A change blends over. @default 'meadow' */
  theme?: HillThemeName | HillTheme
  /** On load the hills bounce up, the trees pop out of them and the clouds drift in. @default true */
  entrance?: boolean
  /** Plays the entrance again when it changes. */
  replay?: number
  /** Off, whatever is behind the scene shows instead of the sky. @default true */
  sky?: boolean
  /** @default true */
  trees?: boolean
  /** @default true */
  clouds?: boolean
  /** Drifting clouds and a slight sway of the trees, once everything stands. @default true */
  idle?: boolean
  /** What stands where. Leave entries out, move them or add more. @default HILL_LAYOUT */
  layout?: readonly HillPlacement[]
  /** Called when the entrance has played to its end. */
  onEntranceEnd?: () => void
  /** Names the picture for screen readers. Without it, it is decoration and stays hidden. */
  'aria-label'?: string
  /** What stands in front of the scene. */
  children?: ReactNode
}

export type HillAssetsProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Which assets to show, each in a cell of its own. @default all of them */
  assets?: readonly HillAssetName[]
  theme?: HillThemeName | HillTheme
  /** The side they are seen from. The layers of hills only have a front. @default 'front' */
  view?: AssetView
  /** Off, whatever is behind the assets shows instead of the sky. @default true */
  sky?: boolean
  /** How many cells stand in a row. @default 4 */
  columns?: number
}
