import type { PageColors, Rgb } from './magic-book.types'

/** The timing chart is written in frames of 24 per second, like an animator's sheet. */
export const FPS = 24

/** A page, in page widths. */
export const PAGE = { width: 1, height: 1.32, gap: 0.013 } as const
/** Leaf 0 is the back cover, the last one the front cover, pages in between. */
export const LEAVES = 13
export const COVER = LEAVES - 1
/** Pages stand a little proud of each other while the book is open: radians at spine, then at tip. */
export const FAN = 0.2
export const CURL = 0.42

/**
 * frame | pose               | why
 *   0–6 | dips, leans back   | anticipation
 *  6–22 | cover arcs open    | fast middle, soft top
 * 22–34 | open, breathing    | the reveal can be read
 * 34–78 | five pages turn    | uneven starts, so it never ticks like a machine
 * 78–92 | falls shut         | still gaining speed when it hits
 * 92–106| squash, two hops   | weight
 *106–110| twists back        | anticipation
 *110–134| one full turn      | settles into a float
 */
export const BEATS = {
  open: [6, 22],
  shut: [80, 92],
  hops: [
    { from: 94, to: 101, height: 0.17 },
    { from: 101, to: 105.5, height: 0.07 },
  ],
  twist: [106, 110],
  spin: [110.5, 129],
  end: 138,
} as const

/** Pages right to left: the first frame and how many frames it takes. Gaps of 6, 8, 5, 7. */
export const FLIPS = [
  { at: 34, length: 21 },
  { at: 40, length: 20 },
  { at: 48, length: 22 },
  { at: 53, length: 19 },
  { at: 60, length: 18 },
] as const
/** The outer edge repeats what the spine did, this many frames later. This alone bends the page. */
export const DRAG = 4

/** Camera keys in degrees, from the controller's film: hero, over the top, round, back to hero. */
export const CAMERA = [
  { at: 0, turn: -24, lift: 16, roll: -6 },
  { at: 6, turn: -27, lift: 11, roll: -8 },
  { at: 22, turn: -11, lift: 46, roll: 13 },
  { at: 34, turn: -8, lift: 47, roll: 14 },
  { at: 56, turn: 5, lift: 41, roll: 10 },
  { at: 78, turn: 1, lift: 45, roll: 12 },
  { at: 92, turn: -10, lift: 38, roll: 4 },
  { at: 106, turn: -14, lift: 34, roll: 2 },
  { at: 120, turn: -22, lift: 18, roll: -5 },
  { at: 130, turn: -24, lift: 16, roll: -6 },
] as const

/** Squash keys: frame, height. Full squash lasts under two frames. */
export const SQUASH = [
  [0, 1], [5.5, 0.93], [9, 1.06], [15, 1], [84, 1], [91.9, 1.06], [92.6, 0.8], [94, 0.83],
  [95.6, 1.1], [98, 1], [100.8, 1.04], [101.8, 0.91], [103.4, 1.02], [105.4, 1], [106, 0.97],
  [107.2, 1], [109.8, 0.93], [112.5, 1.07], [119, 1],
] as const

const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]
const page = (...rows: readonly [string, string, string][]): PageColors =>
  rows.map(([inner, middle, outer]) => [rgb(inner), rgb(middle), rgb(outer)] as const)

/** `lining` is the inside of the covers. */
type Palette = { pages: PageColors[]; lining: PageColors; cover: PageColors; core: Rgb; trails: [Rgb, Rgb, Rgb] }

export const PALETTES = {
  prism: {
    pages: [
      page(['#5f86ff', '#95a9ff', '#ffeec8'], ['#ffc4de', '#ff8dbc', '#ffcabf'], ['#ff3d84', '#ff4a94', '#ff2f78']),
      page(['#ffc02e', '#ff8430', '#ff4f8a'], ['#ff5a40', '#ff3545', '#ff5f78'], ['#ff8a3e', '#86d48a', '#2fd596']),
      page(['#ff2f7a', '#ff4a9c', '#ffcf2e'], ['#ffcfe6', '#ff84be', '#ff5aa8'], ['#ffe7a0', '#ffdd55', '#d9e27a']),
      page(['#ff4a86', '#ff5f98', '#ff3d74'], ['#22c389', '#43dc9d', '#2bc48c'], ['#2f62e6', '#4a7cf5', '#5650e0']),
      page(['#ff5a2a', '#ff2a2a', '#ff2038'], ['#ff4a6a', '#ff3040', '#ff4a4a'], ['#7d7bff', '#b892ff', '#ffab9a']),
    ],
    lining: page(['#ff5a3a', '#ff2430', '#ff1c34'], ['#ff5f7a', '#ff3346', '#ff4450'], ['#8f86ff', '#a98cff', '#ffa08c']),
    cover: page(['#5b1c6e', '#a3236e', '#ff4a5f'], ['#3d1f8a', '#7a2bb0', '#e0388c'], ['#1f3fb0', '#4a3fd6', '#8a4bff']),
    core: rgb('#ffe9b8'),
    trails: [rgb('#ff4a94'), rgb('#ffc84a'), rgb('#5f9bff')],
  },
  aurora: {
    pages: [
      page(['#5a3fd8', '#58b8c8', '#8cf0b0'], ['#6448e0', '#6f86ee', '#7fe8a8'], ['#36d69a', '#70e6a0', '#b4f582']),
      page(['#7a3fe0', '#4a6cf0', '#38c8d8'], ['#4a3fd0', '#36a8c8', '#5cf0a8'], ['#ff8f9c', '#b0e88a', '#62f0a0']),
      page(['#ff6f9a', '#c06ae8', '#6a62f0'], ['#38c8b0', '#48e09c', '#a8f58c'], ['#ffc86a', '#b8f07a', '#58e8a0']),
      page(['#3a44c8', '#5a5ce8', '#42c8b8'], ['#4a3cc8', '#8a5ce0', '#52d8b8'], ['#4650d8', '#5cb0e0', '#a0f08a']),
      page(['#ff8aa8', '#ff9cc0', '#ff7a98'], ['#48d8b0', '#70ecb0', '#48d8a0'], ['#4a5cf0', '#58a0f0', '#62e8c0']),
    ],
    lining: page(['#3fe0b0', '#74eeb0', '#a8f58c'], ['#4a6cf0', '#48c0d8', '#6cf0a8'], ['#7a3fe0', '#6a78f0', '#ff94a4']),
    cover: page(['#2c1f78', '#3a56c0', '#2fb8a8'], ['#3a1f8c', '#4a48d0', '#38c898'], ['#6a2fa8', '#8a50e0', '#70e0a0']),
    core: rgb('#e4ffd8'),
    trails: [rgb('#5cf0a8'), rgb('#8a6cff'), rgb('#ff8aa8')],
  },
} satisfies Record<string, Palette>
