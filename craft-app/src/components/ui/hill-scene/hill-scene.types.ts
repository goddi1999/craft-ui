import type { ComponentProps, ReactNode, Ref } from 'react'

import type { PaletteColor } from '@/lib/colors'

import type {
  ASSET_VIEWS,
  CLOUD_ASSETS,
  HILL_ASSETS,
  HILL_EASINGS,
  HILL_EFFECTS,
  HILL_ENTRANCES,
  HILL_THEMES,
  MOUNTAIN_ASSETS,
  THEME_ROLES,
  TREE_ASSETS,
} from './hill-scene.constants'

/** The six drawn themes, and one per colour of the palette. */
export type HillThemeName = keyof typeof HILL_THEMES | PaletteColor
/** A colour of the palette by name, or any CSS colour. */
export type HillAccent = PaletteColor | (string & {})
/** `auto` follows the page. */
export type HillMode = 'light' | 'dark' | 'auto'
export type HillEntrance = (typeof HILL_ENTRANCES)[number]
export type HillEasing = (typeof HILL_EASINGS)[number]
export type HillEffect = (typeof HILL_EFFECTS)[number]
export type HillLight = { brightness: number; shadows: number; side: 'left' | 'right' }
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

/** What a parent can ask of a running scene, through `handleRef`. */
export type HillSceneHandle = {
  /** Plays effects now. Without a name it plays those of the `effects` prop. */
  play: (effects?: HillEffect | readonly HillEffect[]) => void
  /** Plays the entrance again. */
  enter: () => void
}

type HillLook = {
  /** A named theme, or your own colours by role. A change blends over. @default 'meadow' */
  theme?: HillThemeName | HillTheme
  /** Makes a whole theme from one colour. It wins over `theme`. */
  accent?: HillAccent
  /** Night, with moonlight and stars, for every theme. @default 'auto' */
  mode?: HillMode
}

type HillMotion = {
  /** Where everything comes from on load. `true` is `'rise'`, `false` starts finished. @default true */
  entrance?: boolean | HillEntrance
  /** How it arrives. @default 'spring' */
  easing?: HillEasing
  /** Stretches or closes the gaps between one thing and the next; 0 starts all at once. @default 1 */
  stagger?: number
  /** Pace of the entrance and the effects; 2 is twice as fast. @default 1 */
  speed?: number
  /** Strength of the wind in trees, leaves and snow. Below 0 it blows to the left. @default 1 */
  wind?: number
  /** Pace at which the clouds wander. @default 1 */
  cloudSpeed?: number
}

type HillState = {
  /** 1 is in full leaf, 0 bare. A change sheds the leaves or grows them again. @default 1 */
  foliage?: number
  /** On, the clouds fall and stay on the hills; off, they float back up. @default false */
  fallenClouds?: boolean
  /** Falling snow, 0 to 1. @default 0 */
  snow?: number
  /** Stars at night, where the sky is shown. @default true */
  stars?: boolean
}

type HillEffects = {
  /** What `playEffects` and `handle.play()` set off. Each works alone. @default all three */
  effects?: HillEffect | readonly HillEffect[]
  /** Plays the effects once each time it changes. */
  playEffects?: number
  /** `chain`: the clouds' impact shakes the hills, and that sheds the leaves. @default 'chain' */
  effectOrder?: 'chain' | 'together'
  /** How hard the hills shake; 0 is not at all. @default 1 */
  strength?: number
  /** Seconds before leaves and clouds return. `Infinity` leaves them where they are. @default 1.4 */
  effectHold?: number
  /** Called when the effects are over and everything is back. */
  onEffectsEnd?: () => void
}

type HillLighting = {
  /** @default 1 */
  brightness?: number
  /** How dark the shadows are; 0 is none. @default 1 */
  shadows?: number
  /** Where the sun or the moon stands. @default 'left' */
  sunSide?: 'left' | 'right'
}

type HillSceneOwnProps = {
  /** For what happens at a moment and not through a prop. */
  handleRef?: Ref<HillSceneHandle>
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

export type HillSceneProps = Omit<ComponentProps<'div'>, 'children'> &
  HillLook &
  HillMotion &
  HillState &
  HillEffects &
  HillLighting &
  HillSceneOwnProps

type HillAssetsOwnProps = {
  /** Which assets to show, each in a cell of its own. @default all of them */
  assets?: readonly HillAssetName[]
  /** Leaves on the trees: 1 is all of them, 0 shows the branches. @default 1 */
  foliage?: number
  /** The side they are seen from. The layers of hills only have a front. @default 'front' */
  view?: AssetView
  /** Off, whatever is behind the assets shows instead of the sky. @default true */
  sky?: boolean
  /** How many cells stand in a row. @default 4 */
  columns?: number
}

export type HillAssetsProps = Omit<ComponentProps<'div'>, 'children'> &
  HillLook &
  HillAssetsOwnProps
