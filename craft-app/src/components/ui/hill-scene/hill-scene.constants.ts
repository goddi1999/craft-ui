import { BLUSH_RAMP, NEUTRALS, PALETTE } from '@/lib/colors'

import type { HillPlacement, HillTheme } from './hill-scene.types'
import { blend } from './hill-scene.utils'

/** The size of the picture everything is measured in, and the widest view the hills reach. */
export const PICTURE = { width: 736, height: 416, widest: 1240 } as const

/** Back to front. */
export const HILL_ASSETS = [
  'hill-far-right',
  'hill-far-left',
  'hill-mid-left',
  'hill-mid-right',
  'hill-near-left',
  'hill-centre',
  'hill-front-right',
  'hill-front-left',
] as const
/** Whole hills that stand on their own and can be seen from every side. */
export const MOUNTAIN_ASSETS = ['mountain-rolling'] as const
export const TREE_ASSETS = ['tree-smooth', 'tree-knit'] as const
export const CLOUD_ASSETS = ['cloud-round', 'cloud-long', 'cloud-wide', 'cloud-puff'] as const
export const HILL_SCENE_ASSETS = [
  ...MOUNTAIN_ASSETS,
  ...TREE_ASSETS,
  ...CLOUD_ASSETS,
  ...HILL_ASSETS,
] as const
/** The sides from which a single asset can be looked at. */
export const ASSET_VIEWS = ['front', 'three-quarter', 'side', 'top', 'base'] as const

/**
 * What a theme colours. `hillTint` is the second green (or pink, or blue) that some layers lean
 * towards; `horizon` is the sky just over the hills; `sun` is the light and `bounce` what the
 * ground throws back up at the clouds and the crowns.
 */
export const THEME_ROLES = [
  'sky',
  'horizon',
  'hill',
  'hillTint',
  'band',
  'patch',
  'crown',
  'trunk',
  'cloud',
  'sun',
  'bounce',
] as const

/** Where things come from on load. */
export const HILL_ENTRANCES = ['rise', 'slide', 'grow', 'drop'] as const
/** How they arrive. */
export const HILL_EASINGS = ['spring', 'elastic', 'bounce', 'smooth', 'snap'] as const
/** What can happen to the scene. Each works alone; together they are one event, in this order. */
export const HILL_EFFECTS = ['cloud-fall', 'shake', 'shed'] as const

const WHITE = NEUTRALS[50]

/** Every colour of the scene, by role, taken from the shared colours in `@/lib/colors`. */
export const HILL_THEMES = {
  /** The reference: yellow-green felt under a clear blue sky. */
  meadow: {
    sky: blend(blend(PALETTE.cyan, PALETTE.blue, 0.25), WHITE, 0.14),
    horizon: blend(blend(PALETTE.cyan, PALETTE.blue, 0.15), WHITE, 0.32),
    hill: blend(blend(PALETTE.lemon, WHITE, 0.12), PALETTE.lime, 0.07),
    hillTint: blend(PALETTE.lemon, PALETTE.lime, 0.28),
    band: blend(PALETTE.cream, PALETTE.amber, 0.18),
    patch: blend(PALETTE.peach, PALETTE.amber, 0.35),
    crown: blend(blend(PALETTE.orange, PALETTE.peach, 0.4), PALETTE.amber, 0.35),
    trunk: blend(blend(PALETTE.brown, PALETTE.tangerine, 0.2), PALETTE.ink, 0.3),
    cloud: WHITE,
    sun: blend(PALETTE.cream, WHITE, 0.5),
    bounce: blend(PALETTE.amber, PALETTE.lemon, 0.6),
  },
  blossom: {
    sky: blend(PALETTE.lavender, WHITE, 0.62),
    horizon: BLUSH_RAMP[4],
    hill: blend(PALETTE.rose, WHITE, 0.42),
    hillTint: blend(PALETTE.coral, WHITE, 0.42),
    band: PALETTE.cream,
    patch: blend(PALETTE.lavender, WHITE, 0.25),
    crown: blend(PALETTE.orchid, PALETTE.rose, 0.45),
    trunk: blend(PALETTE.plum, PALETTE.ink, 0.3),
    cloud: WHITE,
    sun: BLUSH_RAMP[4],
    bounce: BLUSH_RAMP[1],
  },
  lagoon: {
    sky: blend(PALETTE.peach, WHITE, 0.45),
    horizon: blend(PALETTE.lemon, WHITE, 0.62),
    hill: PALETTE.turquoise,
    hillTint: blend(PALETTE.cyan, PALETTE.teal, 0.2),
    band: blend(PALETTE.sand, WHITE, 0.45),
    patch: PALETTE.lemon,
    crown: PALETTE.coral,
    trunk: blend(PALETTE.brown, PALETTE.plum, 0.4),
    cloud: WHITE,
    sun: PALETTE.cream,
    bounce: PALETTE.peach,
  },
  harvest: {
    sky: blend(PALETTE.mustard, WHITE, 0.62),
    horizon: PALETTE.cream,
    hill: blend(PALETTE.tangerine, PALETTE.orange, 0.4),
    hillTint: PALETTE.amber,
    band: blend(PALETTE.cream, PALETTE.sand, 0.3),
    patch: PALETTE.cherry,
    crown: PALETTE.moss,
    trunk: blend(PALETTE.brown, PALETTE.ink, 0.45),
    cloud: WHITE,
    sun: blend(PALETTE.cream, PALETTE.amber, 0.15),
    bounce: PALETTE.orange,
  },
  winter: {
    sky: blend(PALETTE.blue, WHITE, 0.45),
    horizon: blend(PALETTE.blue, WHITE, 0.75),
    hill: blend(PALETTE.sky, WHITE, 0.82),
    hillTint: blend(PALETTE.indigo, WHITE, 0.76),
    band: blend(PALETTE.blue, WHITE, 0.52),
    patch: blend(PALETTE.turquoise, WHITE, 0.4),
    crown: PALETTE.pine,
    trunk: blend(PALETTE.brown, PALETTE.ink, 0.3),
    cloud: WHITE,
    sun: WHITE,
    bounce: blend(PALETTE.blue, WHITE, 0.6),
  },
  dusk: {
    sky: blend(PALETTE.navy, PALETTE.ink, 0.35),
    horizon: blend(PALETTE.plum, PALETTE.indigo, 0.35),
    hill: blend(PALETTE.indigo, PALETTE.navy, 0.25),
    hillTint: blend(PALETTE.purple, PALETTE.plum, 0.35),
    band: blend(PALETTE.lavender, PALETTE.indigo, 0.2),
    patch: PALETTE.orchid,
    crown: PALETTE.amber,
    trunk: blend(PALETTE.plum, PALETTE.ink, 0.5),
    cloud: blend(PALETTE.lavender, PALETTE.slate, 0.35),
    sun: blend(PALETTE.lavender, WHITE, 0.55),
    bounce: PALETTE.orchid,
  },
} as const satisfies Record<string, HillTheme>

/** The picture. The entries past its edges only show in wider or taller boxes. */
export const HILL_LAYOUT: readonly HillPlacement[] = [
  { asset: 'hill-far-right', depth: 0 },
  { asset: 'hill-far-left', depth: 1 },
  { asset: 'hill-mid-left', depth: 2 },
  { asset: 'hill-mid-right', depth: 3 },
  { asset: 'hill-near-left', depth: 4 },
  { asset: 'hill-centre', depth: 5 },
  { asset: 'hill-front-right', depth: 6 },
  { asset: 'hill-front-left', depth: 7 },

  { asset: 'tree-smooth', on: 'hill-mid-right', x: 396, y: 226, scale: 0.9, behind: true },
  { asset: 'tree-smooth', on: 'hill-mid-right', x: 480, y: 206, scale: 0.78, behind: true },
  { asset: 'tree-knit', on: 'hill-mid-right', x: 518, y: 185, scale: 0.79, behind: true },
  { asset: 'tree-knit', on: 'hill-mid-right', x: 664, y: 175, scale: 0.87, behind: true },
  { asset: 'tree-smooth', on: 'hill-front-left', x: -7, y: 356, scale: 1, behind: true },
  { asset: 'tree-knit', on: 'hill-front-left', x: 40, y: 339, scale: 0.92, behind: true },
  { asset: 'tree-smooth', on: 'hill-front-left', x: 115, y: 312, scale: 1, behind: true },
  { asset: 'tree-knit', on: 'hill-front-left', x: 266, y: 304, scale: 1, behind: true },
  { asset: 'tree-knit', on: 'hill-front-right', x: 701, y: 423, scale: 0.95 },
  { asset: 'tree-knit', on: 'hill-far-left', x: -120, y: 232, scale: 0.8, behind: true },
  { asset: 'tree-smooth', on: 'hill-front-right', x: 842, y: 318, scale: 1, behind: true },

  { asset: 'cloud-round', x: 44, y: 44, rise: 0.4 },
  { asset: 'cloud-puff', x: 149, y: 46, rise: 0.75 },
  { asset: 'cloud-long', x: 371, y: 82, rise: 0.12 },
  { asset: 'cloud-puff', x: 529, y: 80, scale: 0.63, rise: 0.4 },
  { asset: 'cloud-wide', x: 638, y: 28, rise: 0.8 },
  { asset: 'cloud-long', x: -170, y: 92, scale: 0.8, rise: 0.5 },
  { asset: 'cloud-puff', x: 806, y: 92, rise: 0.5 },
  { asset: 'cloud-round', x: 905, y: 70, scale: 0.8, rise: 0.6 },
]
