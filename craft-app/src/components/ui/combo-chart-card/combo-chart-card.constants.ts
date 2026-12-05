export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Space for the left and right tick labels and the x labels under the plot, in px. */
export const MARGIN = { left: 44, right: 40, top: 8, bottom: 24 } as const

/** Gridline intervals; both axes share them so the gridlines line up. */
export const TICK_COUNT = 4

/** Bar width as a share of its column, and its cap in px. */
export const BAR_SHARE = 0.56
export const BAR_MAX_WIDTH = 28

/** Narrowest gap between x labels before every other one is skipped. */
export const MIN_LABEL_SPACING = 36

export const DIMMED_OPACITY = 0.4

export const DEFAULT_LINE_COLOR = 'color-mix(in oklab, var(--foreground) 70%, transparent)'
