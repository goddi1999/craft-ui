/** Strong ease-out, as a motion cubic-bezier. */
export const SCATTER_EASE = [0.23, 1, 0.32, 1] as const

/** Dot radius in px when no point carries `z`, or for the default range. */
export const SCATTER_SIZE_RANGE: [number, number] = [5, 13]

/** Intervals between axis ticks. */
export const SCATTER_X_TICKS = 4
export const SCATTER_Y_TICKS = 3

/** Mantissas a tick step may use, so ticks land on readable numbers. */
export const SCATTER_NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10]

/** Pop-in stagger per dot, in x order. */
export const SCATTER_STAGGER_S = 0.035

/** Opacity of series that are not hovered. */
export const SCATTER_DIM = 0.25
