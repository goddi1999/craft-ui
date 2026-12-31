/** Finish of the glasses, read off the product photos. */
export const GLASSES_COLORS = {
  metal: '#8d8681',
  edge: '#a9a5a2',
  rubber: '#3a3633',
  inside: '#34343a',
  barrel: '#3d3d44',
  dark: '#050505',
} as const

/** The light that runs round the border of the glasses and of the lenses, in this order. */
export const GLOW_COLORS = ['#38c6ff', '#4f7dff', '#b05cff', '#ff6fc4'] as const

/** Half the width of the front. One unit is about a decimetre. */
export const HALF_WIDTH = 0.75
export const HALF_HEIGHT = 0.31
/** Where the lenses sit behind the front. Units of the model. */
export const LENS = { x: 0.36, y: 0, z: -0.27, radius: 0.19 } as const

/**
 * The lens is a circle with its lower inner side cut flat for the nose. `CUT` is the way to that
 * side, seen outwards from the nose, how deep it goes and how wide it is.
 */
export const LENS_CUT = { x: -0.88, y: -0.47, depth: 0.2, width: 0.75 } as const
