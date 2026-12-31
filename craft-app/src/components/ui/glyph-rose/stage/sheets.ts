import { mix, smooth } from '../glyph-rose.utils'

/*
 * Every part of the flower is a curved sheet, sampled on the same small grid. Text runs along the
 * columns (`s`, 0 to 1) and rows follow each other along `v` (0 to 1).
 */
export const COLUMNS = 25
export const ROWS = 21

export type PartName = 'stem' | 'leaves' | 'sepals' | 'petals'
export type Sheet = {
  part: PartName
  /** Place within its part, 0 is the first and 1 the last. */
  order: number
  /** The point of the surface at `s` and `v`, written to `out`. */
  shape: (s: number, v: number, bloom: number, out: Float32Array, at: number) => void
}

const PETALS = 42
const SEPALS = 5
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const STEM_FOOT = -1.95

/** Where each leaf leaves the stem, where it points to, and how large it is. */
const LEAVES = [
  { y: -1.5, heading: 0.95, length: 0.92, width: 0.2 },
  { y: -1.12, heading: -1.35, length: 1.42, width: 0.23 },
  { y: -0.8, heading: 1.75, length: 1.4, width: 0.22 },
] as const

/** The middle of the stem. The flower sits at its top, on the origin. */
const stemX = (y: number) => 0.22 * Math.sin(0.9 * y)
const stemZ = (y: number) => 0.05 * Math.sin(1.7 * y)

const stem: Sheet = {
  part: 'stem',
  order: 0,
  shape(s, v, _bloom, out, at) {
    const y = mix(STEM_FOOT, 0.03, s)
    const radius = 0.045 + 0.05 * smooth(-0.22, 0, y)
    const around = v * Math.PI * 2
    out[at] = stemX(y) + radius * Math.sin(around)
    out[at + 1] = y
    out[at + 2] = stemZ(y) + radius * Math.cos(around)
  },
}

/** A blade that climbs, tips over and hangs: its angle falls evenly, which makes an arc. */
const leaves = LEAVES.map(({ y, heading, length, width }, index): Sheet => {
  const climb = 0.95
  const turn = -2.15
  return {
    part: 'leaves',
    order: index / (LEAVES.length - 1),
    shape(s, v, _bloom, out, at) {
      const angle = climb + turn * s
      const along = (length * (Math.sin(angle) - Math.sin(climb))) / turn
      const up = (length * (Math.cos(climb) - Math.cos(angle))) / turn
      const across = v * 2 - 1
      const teeth = 1 + 0.12 * ((s * 11) % 1) * smooth(0.12, 0.3, s)
      const half = width * (0.06 + Math.sin(Math.PI * s ** 0.8) ** 0.9) * teeth
      const side = across * half
      // folded along the middle, like a leaf
      const fold = Math.abs(across) * half * 0.45
      out[at] = stemX(y) + Math.sin(heading) * along + Math.cos(heading) * side
      out[at + 1] = y + up + fold
      out[at + 2] = stemZ(y) + Math.cos(heading) * along - Math.sin(heading) * side
    },
  }
})

const sepals = Array.from({ length: SEPALS }, (_, index): Sheet => {
  const heading = (index / SEPALS) * Math.PI * 2 + 0.35
  return {
    part: 'sepals',
    order: index / (SEPALS - 1),
    shape(s, v, bloom, out, at) {
      const across = v * 2 - 1
      const side = across * 0.17 * (0.15 + Math.sin(Math.PI * s ** 0.62) ** 0.8)
      const reach = 0.05 + 0.6 * s
      const up = mix(0.16 * s ** 3 - 0.06 * s, -0.34 * s ** 1.8, bloom) - 0.03
      out[at] = Math.sin(heading) * reach + Math.cos(heading) * side
      out[at + 1] = up - Math.abs(across) * 0.05 * Math.sin(Math.PI * s)
      out[at + 2] = Math.cos(heading) * reach - Math.sin(heading) * side
    },
  }
})

/** In the bud all petals are equally long. */
const BUD_LENGTH = 1.32
/** Steps the outline of a petal is walked in, from its foot to its edge. */
const WALK = 18

const petals = Array.from({ length: PETALS }, (_, index): Sheet => {
  const layer = index / (PETALS - 1)
  const turn = index * GOLDEN
  // the edges of the open petals lie on a dome: high in the heart, low and wide outside
  const edgeRadius = mix(0.04, 1.2, layer ** 0.72)
  const edgeHeight = mix(0.8, 0.14, layer ** 2)
  const length = Math.hypot(edgeRadius, edgeHeight) * 1.06
  const openLean = Math.atan2(edgeRadius, edgeHeight)
  const foot = 0.02 + 0.07 * layer
  const spread = mix(1.5, 0.74, layer ** 0.6)
  const wave = index * 2.4

  return {
    part: 'petals',
    order: layer,
    shape(s, v, bloom, out, at) {
      const across = s * 2 - 1
      // the outer petals open first, the heart follows
      const open = smooth(0, 1, bloom * 1.4 - (1 - layer) * 0.4)
      const lean = mix(mix(0, 0.16, layer), openLean, open)
      const cup = mix(0.85, mix(0.8, 1.7, layer), open)
      const lip = open * mix(0.7, 1.35, layer)
      // a round outline: the edge is lower at both sides
      const reach = v * (1 - 0.3 * Math.abs(across) ** 3.2)

      let radius = foot + 0.14 * layer * (1 - open)
      let height = 0
      const step = (mix(BUD_LENGTH, length, open) * reach) / WALK
      for (let i = 0; i < WALK; i++) {
        const u = (reach * (i + 0.5)) / WALK
        const angle = lean + cup * (0.5 - u) + lip * smooth(0.68, 1, u)
        radius += Math.sin(angle) * step
        height += Math.cos(angle) * step
      }

      // one side lies under its neighbour, the edge is a little wavy
      radius = Math.max(0.012, radius * (1 + 0.07 * across) + 0.018 * across)
      height += 0.035 * Math.sin(across * 4 + wave) * v ** 3 * mix(0.4, 1, open)
      // each petal hangs a little to one side, so that the edges cross
      height += 0.07 * across * layer * open * v * v
      const around = turn + across * spread * (0.6 + 0.4 * smooth(0, 0.6, v))
      out[at] = radius * Math.sin(around)
      out[at + 1] = height
      out[at + 2] = radius * Math.cos(around)
    },
  }
})

export const SHEETS: readonly Sheet[] = [stem, ...leaves, ...sepals, ...petals]

/** Four numbers per point (the fourth is unused), ready to be a texture. */
export const createPoints = () => new Float32Array(SHEETS.length * ROWS * COLUMNS * 4)

/** Writes the shape of the flower. After the first time only what opens has to be written again. */
export function shapeSheets(points: Float32Array, bloom: number, isFirst: boolean) {
  SHEETS.forEach(({ part, shape }, index) => {
    if (!isFirst && (part === 'stem' || part === 'leaves')) return
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const at = ((index * ROWS + row) * COLUMNS + column) * 4
        shape(column / (COLUMNS - 1), row / (ROWS - 1), bloom, points, at)
      }
    }
  })
}
