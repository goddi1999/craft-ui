import type { MasonryCardParts } from './masonry-gallery.types'

export const SHOW_ALL: MasonryCardParts = {
  title: true,
  author: true,
  category: true,
  save: true,
  copyLink: true,
  expand: true,
}

/** Mirrors `chart-card` CHART_COLORS red, copied so this folder stays self-contained. */
export const SAVE_RED = '#e8483f'

/** Card height added below the image for the title and author, as a share of the column width. */
export const FOOTER_WEIGHT = 0.22

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Stagger between cards of one batch as they arrive, in s; capped so long pages don't drag. */
export const ENTER_STAGGER = 0.035
export const ENTER_STAGGER_MAX = 0.35

/** Placeholder cards per column while a page loads, and their height ratios. */
export const SKELETON_RATIOS = [1.25, 0.8, 1.05, 0.62, 1.4, 0.9]
