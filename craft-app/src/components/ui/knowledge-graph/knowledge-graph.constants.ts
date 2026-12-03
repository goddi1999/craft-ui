export const ACCENT = '#7c4dff'

export const NODE_R = 11
export const FOCUS_R = 16

/** d3-style forces, tuned for 5–15 nodes. */
export const SIM = {
  /** Pairwise push between nodes. */
  charge: 4200,
  /** Edge spring stiffness. */
  link: 0.08,
  /** Edge rest length as a share of the smaller side of the canvas. */
  linkLength: 0.34,
  /** Pull of the focused note to the centre, and of everyone else. */
  focusPull: 0.16,
  gravity: 0.02,
  /** Share of velocity lost every tick. */
  velocityDecay: 0.42,
  alphaDecay: 0.018,
  alphaMin: 0.004,
  /** Keep nodes this far inside the canvas. */
  margin: 28,
} as const

/** Notes that leave the graph fade for this long before they unmount. */
export const LEAVE_MS = 280
/** Pointer travel before a press on a node becomes a drag instead of a click. */
export const DRAG_SLOP = 4
