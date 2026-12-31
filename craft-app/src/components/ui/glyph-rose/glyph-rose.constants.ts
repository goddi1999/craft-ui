/** Length of the film, in seconds. */
export const DURATION = 15
/** How long the open rose stands before a loop starts over. */
export const LOOP_HOLD = 1.5

/** When each part gathers its letters, in seconds. */
export const GROW = {
  stem: { from: -0.35, to: 1.1 },
  leaves: { from: 1.75, to: 3 },
  sepals: { from: 2.5, to: 3 },
  petals: { from: 2.1, to: 6.55 },
} as const
/** How long one letter travels to its place. */
export const FLIGHT = { green: 0.5, petals: 0.95 } as const

/** From bud to open rose. */
export const BLOOM = { from: 4.9, to: 9.8 } as const
/** The camera rises with the flower and looks into it. */
export const RISE = { from: 5, to: 9.8 } as const
/** From here on single letters come loose. */
export const DRIFT = { from: 8.6, life: 3.6 } as const
