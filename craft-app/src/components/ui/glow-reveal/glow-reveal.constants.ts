export const GLOW_VARIANTS = ['sweep', 'trace', 'wave'] as const

/** Measured on the reference, in ms from a block's first light. */
export const GLOW_TIMES = {
  /** The outline comes into focus while the content is wiped in. */
  focus: 330,
  /** The beam sets off just before the outline is sharp. */
  beamAt: 280,
  beam: 700,
  fadeAt: 1100,
  fade: 330,
} as const

export const GLOW_STAGGER = { row: 600, item: 150 } as const

/** `trace`: the lap starts while the outline is still coming into focus. */
export const TRACE_TIMES = { lapAt: 120, lap: 900 } as const

/** `wave`: one beam crosses the whole stage. Its width is a share of the stage. */
export const WAVE = { crossing: 1900, beamShare: 0.24, focus: 200 } as const

/** The beam leans 18°, its top to the right. */
export const BEAM_LEAN = Math.tan((18 * Math.PI) / 180)

/** Without motion: a short fade, rows close together, no beam. */
export const STILL_TIMES = { fade: 240, row: 60, light: 700 } as const
