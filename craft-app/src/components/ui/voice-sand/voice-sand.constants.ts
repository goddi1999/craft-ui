export const GRAINS = ['glyph', 'dot', 'tile'] as const

type Rgb = readonly [number, number, number]
type Sand = {
  title: string
  /** Colour at the top of the pile and at its foot. */
  top: Rgb
  foot: Rgb
  /** The panel is light: dark sand on a bright ground. */
  light?: boolean
}

export const SANDS = {
  white: { title: 'White', top: [255, 255, 255], foot: [255, 255, 255] },
  aqua: { title: 'Aqua', top: [120, 247, 210], foot: [94, 226, 188] },
  lilac: { title: 'Lilac', top: [240, 235, 255], foot: [226, 216, 255] },
  graphite: { title: 'Graphite', top: [52, 52, 58], foot: [52, 52, 58], light: true },
  dune: { title: 'Mist & sand', top: [186, 208, 226], foot: [240, 224, 198] },
} as const satisfies Record<string, Sand>

/** From thin to dense: the middle of the pile takes the heavy characters. */
export const GLYPHS = '.:;+1ivxzsaokwe3Z8B#M&@'

/** The size of a cell in px, for each grain. */
export const CELL = {
  glyph: { x: 5.2, y: 8.6 },
  dot: { x: 5.6, y: 5.6 },
  tile: { x: 5.6, y: 5.6 },
} as const

/** Ms between two letters of new text. */
export const LETTER_MS = 44
/** Grains that can be in the air. */
export const MOST_FLYING = 140
export const FLIGHT_MS = 720
