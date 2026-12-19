import type { HistoryFeel, HistorySurface, HistoryTint } from './history-overview.types'

type Spring = { type: 'spring'; duration: number; bounce: number }
const spring = (duration: number, bounce = 0): Spring => ({ type: 'spring', duration, bounce })

/**
 * One spring per action, because each move has its own weight. Zooming out is the system
 * answering a tap, so it is quick and lands flat. Opening a card is the user's choice
 * arriving, so it travels a little longer and settles. Snapping in the strip and turning a
 * page are small moves that should feel light.
 */
export const FEELS: Record<
  HistoryFeel,
  { zoomOut: Spring; open: Spring; snap: Spring; turn: Spring }
> = {
  smooth: {
    zoomOut: spring(0.48),
    open: spring(0.58, 0.06),
    snap: spring(0.42, 0.08),
    turn: spring(0.46),
  },
  snappy: { zoomOut: spring(0.34), open: spring(0.4), snap: spring(0.28), turn: spring(0.32) },
  bouncy: {
    zoomOut: spring(0.5, 0.1),
    open: spring(0.62, 0.22),
    snap: spring(0.46, 0.24),
    turn: spring(0.5, 0.16),
  },
}

// how the strip shows depth: each step away from the centre card shrinks and fades it a little
export const DEPTH = { scale: 0.05, fade: 0.14, steps: 2 }
// labels arrive after the zoom has mostly landed, rising a few pixels into place
export const LABEL = { from: 0.72, rise: 6 }
// the bottom button swaps its icon in place
export const ICON_SWAP = { duration: 0.16, ease: [0.23, 1, 0.32, 1] } as const

// gap between full-size pages when sliding page to page, and between cards in the strip
export const PAGE_GAP = 24
export const CARD_GAP = 14
// visible corner radius of a page at full size
export const RADIUS = 18

// a drag shorter than this still counts as a click on a card
export const DRAG_SLOP = 6
// how far a fling carries, in seconds of travel
export const FLING = 0.18
// wheel sensitivity, and how long after the last wheel event the strip settles
export const WHEEL = 0.7
export const WHEEL_SETTLE_MS = 140

// on a page: how far a swipe must go (in pages) to turn, how much the first and last page give
// at the edge, and how much horizontal wheel travel turns one page, then a pause before the next
export const PAGE_SWIPE = 0.18
export const EDGE_RESIST = 0.3
export const WHEEL_STEP = 90
export const WHEEL_COOLDOWN_MS = 500

/**
 * The agent bot's studio palette, copied so this folder stays self-contained. A tint is mixed
 * into the ground, never painted over it, so every surface keeps its own lightness.
 */
export const TINTS: Record<Exclude<HistoryTint, 'none'>, string> = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
}

// each ground sets its base and how strongly a tint shows on it, plus the colours the fades,
// labels, controls and shadows read
const ON_LIGHT =
  '[--hv-text:rgb(0_0_0/0.62)] [--hv-control:rgb(255_255_255/0.9)] [--hv-control-text:#111] [--hv-ring:#111] [--hv-shadow:0.28]'
const ON_DARK =
  '[--hv-text:rgb(255_255_255/0.75)] [--hv-control:rgb(0_0_0/0.7)] [--hv-control-text:#fff] [--hv-ring:#fff] [--hv-shadow:0.6]'
const ON_DARK_AUTO =
  'dark:[--hv-text:rgb(255_255_255/0.75)] dark:[--hv-control:rgb(0_0_0/0.7)] dark:[--hv-control-text:#fff] dark:[--hv-ring:#fff] dark:[--hv-shadow:0.6]'
const LIGHT = `[--hv-base:#f1f1f3] [--hv-mix:14%] ${ON_LIGHT}`
const GRAY = `[--hv-base:#d6d6da] [--hv-mix:18%] ${ON_LIGHT}`
const CHARCOAL = `[--hv-base:#2a2a2f] [--hv-mix:18%] ${ON_DARK}`
const DARK = `[--hv-base:#0e0e10] [--hv-mix:16%] ${ON_DARK}`

export const SURFACES: Record<HistorySurface, string> = {
  light: LIGHT,
  gray: GRAY,
  charcoal: CHARCOAL,
  dark: DARK,
  auto: `${LIGHT} dark:[--hv-base:#0e0e10] dark:[--hv-mix:16%] ${ON_DARK_AUTO}`,
}

// the ground itself: the base with the tint mixed in (no tint leaves the base as it is)
export const GROUND =
  '[--hv-surface:color-mix(in_oklab,var(--hv-tint,var(--hv-base))_var(--hv-mix),var(--hv-base))] bg-(--hv-surface) transition-[background-color] duration-300 ease-out'

// the round controls over the pages: the strip toggle, close, and the edge arrows
export const CONTROL =
  'grid size-11 place-items-center rounded-xl bg-(--hv-control) text-(--hv-control-text) shadow-lg backdrop-blur-md outline-none transition-[opacity,scale,translate] duration-150 [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] focus-visible:ring-2 focus-visible:ring-(--hv-ring) active:scale-[0.94] sm:size-10'
