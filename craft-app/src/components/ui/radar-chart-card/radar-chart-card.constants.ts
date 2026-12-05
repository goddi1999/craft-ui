// Drawn in a fixed viewBox that scales with the card; 400 wide reads 1:1 on a typical dashboard card.
export const VIEW_W = 400
export const VIEW_H = 290
export const CX = VIEW_W / 2
export const CY = 146
export const RADIUS = 104
/** Distance from the outer ring to an axis label. */
export const LABEL_GAP = 16
/** Wedge hit areas reach a little past the labels. */
export const HIT_RADIUS = RADIUS + 44

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_OUT_CSS = 'cubic-bezier(0.23, 1, 0.32, 1)'

/** Grid rings and spokes. */
export const GRID_STROKE = 'color-mix(in oklab, var(--foreground) 12%, transparent)'

export const DEFAULT_FORMAT = (value: number) => Math.round(value).toLocaleString()
