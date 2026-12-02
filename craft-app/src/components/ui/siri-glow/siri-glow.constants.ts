// pink, orange, gold, blue, cyan, purple: sampled from an iOS screen recording
export const DEFAULT_COLORS = ['#ff3b8d', '#ff7a3d', '#ffc94d', '#3d8bff', '#4fd0ff', '#a259ff'] as const

/** Seconds for the colours to travel once round the edge. */
export const FLOW_DURATION = 6
/** Seconds for one breath of the soft glow (in and out). */
export const BREATH_DURATION = 2.6

// measured at 120 fps: the wash peaks ~150 ms after the trigger and has drained to the edges by
// ~750 ms; the edge glow is fully up by ~300 ms and fades in ~400 ms when it ends
export const BLOOM_DURATION = 0.75
export const EDGE_IN = 0.3
export const EDGE_OUT = 0.4

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
