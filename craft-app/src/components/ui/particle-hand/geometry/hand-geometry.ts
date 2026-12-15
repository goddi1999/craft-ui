import { BufferGeometry, Float32BufferAttribute, Uint8BufferAttribute } from 'three'

import { BONE_COUNT } from './hand-rig'
import { buildHandSkin, type HandSkin } from './hand-skin'

/** Centimetres between the rows of dots, and between the contour lines. */
const DOT_ROW_GAP = 0.2
const LINE_GAP = 0.32
/** Keeps the rows off the mesh's own vertices, where a row would fall between two triangles. */
const ROW_OFFSET = 0.37
const DOT_GAP = 0.135
/** Loose dots per square centimetre, between the rows. */
const LOOSE_DOTS = 26

/** A small seeded generator, so every hand gets the same dots. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A point on the skin: a mix of up to three vertices. */
type Spot = readonly (readonly [vertex: number, share: number])[]

/** Four bones are plenty for any one spot. */
const INFLUENCES = 4

function toGeometry(skin: HandSkin, spots: Spot[], random?: () => number) {
  const position: number[] = []
  const normal: number[] = []
  const reach: number[] = []
  const bones = new Uint8Array(spots.length * INFLUENCES)
  const shares = new Float32Array(spots.length * INFLUENCES)
  const mixed = new Float32Array(BONE_COUNT)

  spots.forEach((spot, i) => {
    const mix = (source: Float32Array, size: number, k: number) => {
      let sum = 0
      for (const [vertex, share] of spot) sum += source[vertex * size + k] * share
      return sum
    }
    for (let k = 0; k < 3; k++) {
      position.push(mix(skin.positions, 3, k))
      normal.push(mix(skin.normals, 3, k))
    }
    reach.push(mix(skin.reach, 1, 0))
    for (let k = 0; k < BONE_COUNT; k++) mixed[k] = mix(skin.weights, BONE_COUNT, k)

    let total = 0
    for (let n = 0; n < INFLUENCES; n++) {
      let strongest = 0
      for (let k = 1; k < BONE_COUNT; k++) if (mixed[k] > mixed[strongest]) strongest = k
      bones[i * INFLUENCES + n] = strongest
      shares[i * INFLUENCES + n] = mixed[strongest]
      total += mixed[strongest]
      mixed[strongest] = 0
    }
    for (let n = 0; n < INFLUENCES; n++) shares[i * INFLUENCES + n] /= total
  })

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3))
  geometry.setAttribute('reach', new Float32BufferAttribute(reach, 1))
  geometry.setAttribute('bones', new Uint8BufferAttribute(bones, INFLUENCES))
  geometry.setAttribute('shares', new Float32BufferAttribute(shares, INFLUENCES))
  if (random) {
    const seeds = Float32Array.from({ length: spots.length * 4 }, random)
    geometry.setAttribute('seed', new Float32BufferAttribute(seeds, 4))
  }
  return geometry
}

/** The contour lines around the hand, as pairs of spots on triangle edges. */
function traceRows({ triangles, along }: HandSkin, gap: number) {
  const rows: [Spot, Spot][] = []
  for (let i = 0; i < triangles.length; i += 3) {
    const corners = triangles.slice(i, i + 3)
    const levels = corners.map((vertex) => along[vertex] / gap + ROW_OFFSET)
    for (let row = Math.ceil(Math.min(...levels)); row < Math.max(...levels); row++) {
      const ends: Spot[] = []
      for (let e = 0; e < 3; e++) {
        const next = (e + 1) % 3
        if (levels[e] < row === levels[next] < row) continue
        const t = (row - levels[e]) / (levels[next] - levels[e])
        ends.push([
          [corners[e], 1 - t],
          [corners[next], t],
        ])
      }
      if (ends.length === 2) rows.push([ends[0], ends[1]])
    }
  }
  return rows
}

const blendSpots = (a: Spot, b: Spot, t: number): Spot => [
  ...a.map(([vertex, share]) => [vertex, share * (1 - t)] as const),
  ...b.map(([vertex, share]) => [vertex, share * t] as const),
]

function scatterDots(skin: HandSkin, rows: [Spot, Spot][], random: () => number) {
  const { positions, triangles } = skin
  const place = (spot: Spot, k: number) =>
    spot.reduce((sum, [vertex, share]) => sum + positions[vertex * 3 + k] * share, 0)
  const dots: Spot[] = []
  const times = (amount: number) => Math.floor(amount + random())

  for (const [a, b] of rows) {
    const length = Math.hypot(...[0, 1, 2].map((k) => place(a, k) - place(b, k)))
    for (let n = times(length / DOT_GAP); n > 0; n--) dots.push(blendSpots(a, b, random()))
  }

  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3)
    const edge = (from: number, to: number) =>
      [0, 1, 2].map((k) => positions[to * 3 + k] - positions[from * 3 + k])
    const [ux, uy, uz] = edge(a, b)
    const [vx, vy, vz] = edge(a, c)
    const area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2
    for (let n = times(area * LOOSE_DOTS * skin.reach[a]); n > 0; n--) {
      const root = Math.sqrt(random())
      const t = random()
      dots.push([
        [a, 1 - root],
        [b, root * (1 - t)],
        [c, root * t],
      ])
    }
  }

  // Shuffled, so drawing only the first part thins the hand out evenly.
  for (let i = dots.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[dots[i], dots[j]] = [dots[j], dots[i]]
  }
  return dots
}

export type HandGeometries = { shell: BufferGeometry; lines: BufferGeometry; dots: BufferGeometry }

let cached: HandGeometries | undefined

/** Built once, then shared by every hand on the page. */
export function getHandGeometries(): HandGeometries {
  if (cached) return cached
  const skin = buildHandSkin()
  const random = createRandom(7)
  const shell = toGeometry(
    skin,
    Array.from(skin.reach, (_, vertex): Spot => [[vertex, 1]]),
  )
  shell.setIndex(skin.triangles)
  cached = {
    shell,
    lines: toGeometry(skin, traceRows(skin, LINE_GAP).flat()),
    dots: toGeometry(skin, scatterDots(skin, traceRows(skin, DOT_ROW_GAP), random), random),
  }
  return cached
}
