/**
 * Draws a controller's 2D sheets from its 3D model, so both always agree. Run it after a change
 * in the component's `geometry` folder:
 *
 *   node scripts/generate-controller-drawings.mjs controller-blueprint
 *   node scripts/generate-controller-drawings.mjs xbox-controller
 *
 * Each view is an orthographic projection. A depth buffer decides which part is in front at every
 * point: the borders between parts become outlines, and the model's edges and grid lines are kept
 * where nothing covers them.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { rolldown } from 'rolldown'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const slug = process.argv[2] ?? 'controller-blueprint'
const folder = join(root, 'src/components/ui', slug)

const temporary = await mkdtemp(join(tmpdir(), 'controller-'))
const bundle = await rolldown({ input: join(folder, 'geometry/parts.ts'), platform: 'node' })
await bundle.write({ file: join(temporary, 'parts.mjs'), format: 'esm' })
const { buildController } = await import(pathToFileURL(join(temporary, 'parts.mjs')).href)
await rm(temporary, { recursive: true })
const pieces = buildController().filter((piece) => !piece.effect)

const front = { right: [1, 0, 0], up: [0, 1, 0] }
const iso = (turn, lift) => {
  const [a, b] = [(turn * Math.PI) / 180, (lift * Math.PI) / 180]
  return {
    right: [Math.cos(a), 0, -Math.sin(a)],
    up: [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)],
  }
}
const only =
  (...parts) =>
  (piece) =>
    parts.includes(piece.part)
const rightHalf = (piece) => {
  piece.geometry.computeBoundingBox()
  return piece.geometry.boundingBox.min.x > 0
}
const both = (a, b) => (piece) => a(piece) && b(piece)

const SIDES = {
  front,
  rear: { right: [-1, 0, 0], up: [0, 1, 0] },
  top: { right: [1, 0, 0], up: [0, 0, -1] },
  bottom: { right: [1, 0, 0], up: [0, 0, 1] },
  left: { right: [0, 0, 1], up: [0, 1, 0] },
  right: { right: [0, 0, -1], up: [0, 1, 0] },
}

/** The views of each component; `scale` is pixels of the depth buffer per mm. */
const COMPONENTS = {
  'controller-blueprint': {
    ...SIDES,
    stick: { ...front, scale: 24, keep: both(only('sticks'), rightHalf) },
    'stick-side': {
      right: [1, 0, 0],
      up: [0, 0, 1],
      scale: 24,
      keep: both(only('sticks'), rightHalf),
    },
    dpad: { ...front, scale: 24, keep: only('dpad') },
    buttons: { ...front, scale: 20, keep: only('buttons') },
    trigger: {
      right: [0, 0, -1],
      up: [0, 1, 0],
      scale: 20,
      keep: both(only('bumpers', 'triggers'), rightHalf),
    },
    touchpad: { ...front, scale: 14, keep: only('touchpad') },
    exploded: { ...iso(-42, 22), scale: 8, apart: true },
  },
  'xbox-controller': {
    ...SIDES,
    stick: { ...front, scale: 24, keep: both(only('sticks'), rightHalf) },
    'stick-side': {
      right: [1, 0, 0],
      up: [0, 0, 1],
      scale: 24,
      keep: both(only('sticks'), rightHalf),
    },
    dpad: { ...front, scale: 24, keep: only('dpad') },
    buttons: { ...front, scale: 20, keep: only('buttons') },
    guide: { ...front, scale: 20, keep: only('guide', 'menu') },
    trigger: {
      right: [0, 0, -1],
      up: [0, 1, 0],
      scale: 20,
      keep: both(only('bumpers', 'triggers'), rightHalf),
    },
    // from below, with the front on top, as the layers come apart
    exploded: { ...iso(0, -62), scale: 8, apart: true },
  },
}
const VIEWS = COMPONENTS[slug]

const dot = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

function draw({ right, up, scale = 12, keep, apart = false }) {
  const toward = cross(right, up)
  const shown = pieces.filter((piece) => (apart || !piece.inside) && (!keep || keep(piece)))
  const project = (piece, x, y, z) => {
    const { x: dx, y: dy, z: dz } = piece.apart
    const k = apart ? 1 : 0
    const [px, py, pz] = [x + dx * k, y + dy * k, z + dz * k]
    return [dot(right, px, py, pz), dot(up, px, py, pz), dot(toward, px, py, pz)]
  }
  const meshes = shown.map((piece) => {
    const { array, count } = piece.geometry.getAttribute('position')
    const points = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      points.set(project(piece, array[i * 3], array[i * 3 + 1], array[i * 3 + 2]), i * 3)
    }
    const index = piece.geometry.getIndex()?.array ?? Array.from({ length: count }, (_, i) => i)
    return { points, index }
  })
  const box = [Infinity, Infinity, -Infinity, -Infinity]
  for (const { points } of meshes) {
    for (let i = 0; i < points.length; i += 3) {
      box[0] = Math.min(box[0], points[i])
      box[1] = Math.min(box[1], points[i + 1])
      box[2] = Math.max(box[2], points[i])
      box[3] = Math.max(box[3], points[i + 1])
    }
  }
  const pad = 1
  const [x0, y0] = [box[0] - pad, box[1] - pad]
  const width = Math.ceil((box[2] - box[0] + pad * 2) * scale)
  const height = Math.ceil((box[3] - box[1] + pad * 2) * scale)
  const depth = new Float32Array(width * height).fill(-1e9)
  const owner = new Int16Array(width * height).fill(-1)
  meshes.forEach(({ points, index }, id) => {
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3]
      const [ax, ay] = [(points[a] - x0) * scale - 0.5, (points[a + 1] - y0) * scale - 0.5]
      const [bx, by] = [(points[b] - x0) * scale - 0.5, (points[b + 1] - y0) * scale - 0.5]
      const [cx, cy] = [(points[c] - x0) * scale - 0.5, (points[c + 1] - y0) * scale - 0.5]
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
      if (Math.abs(area) < 1e-9) continue
      for (
        let y = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
        y <= Math.min(height - 1, Math.max(ay, by, cy));
        y++
      ) {
        for (
          let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
          x <= Math.min(width - 1, Math.max(ax, bx, cx));
          x++
        ) {
          const v = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area
          const w = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area
          if (v < -1e-5 || w < -1e-5 || v + w > 1.00001) continue
          const z = points[a + 2] * (1 - v - w) + points[b + 2] * v + points[c + 2] * w
          const cell = y * width + x
          if (z > depth[cell]) {
            depth[cell] = z
            owner[cell] = id
          }
        }
      }
    }
  })

  // dark gaps and glyphs are drawn by their own edges, so they do not get an outline as well
  const quiet = shown.map(({ finish }) => ['dark', 'glyph', 'light', 'led'].includes(finish))
  const raw = Int16Array.from(owner, (id) => (id < 0 ? -1 : quiet[id] ? -2 : id))
  const keys = settle(raw, width, height)
  const key = (cell) => keys[cell]
  // a surface that turns away gets steep just before its border; that is not a fold
  const rim = new Uint8Array(width * height)
  const margin = Math.round(scale * 0.45)
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const cell = y * width + x
      if (keys[cell] === keys[cell + 1] && keys[cell] === keys[cell + width]) continue
      for (let dy = Math.max(-margin, -y); dy <= Math.min(margin, height - 1 - y); dy++) {
        const row = (y + dy) * width
        rim.fill(1, row + Math.max(0, x - margin), row + Math.min(width, x + margin + 1))
      }
    }
  }
  const borders = new Map()
  const corner = (x, y) => y * (width + 1) + x
  const link = (a, b) => {
    if (!borders.has(a)) borders.set(a, [])
    if (!borders.has(b)) borders.set(b, [])
    borders.get(a).push(b)
    borders.get(b).push(a)
  }
  const splits = (a, b) => {
    const [p, q] = [key(a), key(b)]
    if (p === q) return p >= 0 && !rim[a] && Math.abs(depth[a] - depth[b]) > 2.2
    return !((p === -2 && q !== -1) || (q === -2 && p !== -1))
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = y * width + x
      if (x > 0 && splits(cell - 1, cell)) link(corner(x, y), corner(x, y + 1))
      if (y > 0 && splits(cell - width, cell)) link(corner(x, y), corner(x + 1, y))
    }
  }
  const used = new Set()
  const pairOf = (a, b) => (a < b ? a * 1e8 + b : b * 1e8 + a)
  const chains = []
  const walk = (start, next) => {
    const chain = [start]
    let [last, current] = [start, next]
    for (;;) {
      used.add(pairOf(last, current))
      chain.push(current)
      const neighbours = borders.get(current)
      if (neighbours.length !== 2 || current === start) break
      const onward = neighbours[0] === last ? neighbours[1] : neighbours[0]
      if (used.has(pairOf(current, onward))) break
      ;[last, current] = [current, onward]
    }
    chains.push(chain)
  }
  for (const [at, neighbours] of borders) {
    if (neighbours.length === 2) continue
    for (const next of neighbours) if (!used.has(pairOf(at, next))) walk(at, next)
  }
  for (const [at, neighbours] of borders) {
    for (const next of neighbours) if (!used.has(pairOf(at, next))) walk(at, next)
  }
  // a short stretch between two junctions belongs to a longer line; with a loose end it is noise
  const loose = (chain) => [chain[0], chain.at(-1)].some((at) => borders.get(at).length === 1)
  const outline = chains
    .filter((chain) => chain.length > scale * 1.5 || !loose(chain))
    .map((chain) =>
      soften(
        chain.map((at) => [at % (width + 1), Math.floor(at / (width + 1))]),
        scale * 0.3,
      ).map(([x, y]) => [x / scale + x0, y / scale + y0]),
    )

  /** The stretches of a 3D line that nothing covers. */
  const visible = (piece, line, bias) => {
    const out = []
    let run = []
    const flush = () => {
      if (run.length > 1 && lengthOf(run) > 0.5) out.push(run)
      run = []
    }
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [
        project(piece, line[i].x, line[i].y, line[i].z),
        project(piece, line[i + 1].x, line[i + 1].y, line[i + 1].z),
      ]
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25))
      for (let k = i === 0 ? 0 : 1; k <= steps; k++) {
        const t = k / steps
        const [x, y, z] = [0, 1, 2].map((axis) => a[axis] + (b[axis] - a[axis]) * t)
        const cell = Math.floor((y - y0) * scale) * width + Math.floor((x - x0) * scale)
        // steep surfaces change depth within a pixel, so the neighbours may vouch for the point too
        const near = Math.min(
          depth[cell],
          depth[cell + 1] ?? 1e9,
          depth[cell - 1] ?? 1e9,
          depth[cell + width] ?? 1e9,
          depth[cell - width] ?? 1e9,
        )
        if (z >= near - bias) run.push([x, y])
        else flush()
      }
    }
    flush()
    return out
  }
  /** For every part, a spot on its largest piece that can be seen, for a label to point at. */
  const anchors = () => {
    const seen = new Map()
    owner.forEach((id, cell) => {
      if (id < 0) return
      const sum = seen.get(id) ?? { x: 0, y: 0, count: 0 }
      sum.x += cell % width
      sum.y += Math.floor(cell / width)
      sum.count += 1
      seen.set(id, sum)
    })
    const best = {}
    for (const [id, { x, y, count }] of seen) {
      const { part } = shown[id]
      if (count > (best[part]?.count ?? 0)) best[part] = { id, count, x: x / count, y: y / count }
    }
    return Object.fromEntries(
      Object.entries(best).map(([part, { id, x, y }]) => {
        let [spot, nearest] = [0, Infinity]
        owner.forEach((at, cell) => {
          const off =
            at === id ? Math.hypot((cell % width) - x, Math.floor(cell / width) - y) : Infinity
          if (off < nearest) [spot, nearest] = [cell, off]
        })
        const point = [(spot % width) / scale + x0, -(Math.floor(spot / width) / scale + y0)]
        return [part, point.map((n) => Math.round(n * 10) / 10)]
      }),
    )
  }
  const collect = (from, bias) =>
    shown.flatMap((piece) => (piece[from] ?? []).flatMap((line) => visible(piece, line, bias)))

  return {
    box: [box[0], -box[3], box[2] - box[0], box[3] - box[1]].map((n) => Math.round(n * 10) / 10),
    outline: toPath(outline, 0.035),
    edges: toPath(collect('edges', 0.3), 0.03),
    mesh: toPath(collect('mesh', 0.25), 0.06),
    anchors: apart ? anchors() : undefined,
  }
}

/** Slivers thinner than the pen take the label of what surrounds them. */
function settle(keys, width, height) {
  const reach = 2
  const solid = new Uint8Array(keys.length)
  const same = (x, y) => {
    const id = keys[y * width + x]
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++)
        if (keys[(y + dy) * width + x + dx] !== id) return false
    }
    return true
  }
  for (let y = reach; y < height - reach; y++) {
    for (let x = reach; x < width - reach; x++) {
      if (!same(x, y)) continue
      for (let dy = -reach; dy <= reach; dy++)
        solid.fill(1, (y + dy) * width + x - reach, (y + dy) * width + x + reach + 1)
    }
  }
  const out = Int16Array.from(keys, (id, cell) => (solid[cell] || id === -2 ? id : -3))
  for (let pass = 0; pass < 12; pass++) {
    const last = out.slice()
    for (let cell = width; cell < out.length - width; cell++) {
      if (last[cell] !== -3) continue
      const near = [last[cell - 1], last[cell + 1], last[cell - width], last[cell + width]].filter(
        (id) => id !== -3,
      )
      if (near.length) out[cell] = Math.max(...near)
    }
  }
  return out
}

const lengthOf = (line) =>
  line.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - line[i][0], y - line[i][1]), 0)

/** Turns the staircase of a pixel border into a smooth line; closed loops stay closed. */
function soften(line, sigma) {
  const closed = line.length > 3 && line[0][0] === line.at(-1)[0] && line[0][1] === line.at(-1)[1]
  const ring = closed ? line.slice(0, -1) : line
  const reach = Math.ceil(sigma * 2.5)
  const weights = Array.from({ length: reach * 2 + 1 }, (_, i) =>
    Math.exp(-((i - reach) ** 2) / (2 * sigma ** 2)),
  )
  const out = ring.map((_, i) => {
    let [x, y, total] = [0, 0, 0]
    // near a loose end the window shrinks, so the line still starts where it did
    const room = closed ? reach : Math.min(reach, i, ring.length - 1 - i)
    for (let k = -room; k <= room; k++) {
      const [px, py] = ring[closed ? (((i + k) % ring.length) + ring.length) % ring.length : i + k]
      const weight = weights[k + reach]
      x += px * weight
      y += py * weight
      total += weight
    }
    return [x / total, y / total]
  })
  if (closed) out.push(out[0])
  return out
}

/** Ramer–Douglas–Peucker: drops the points that a straight line already explains. */
function simplify(line, tolerance) {
  if (line.length < 3) return line
  const [[ax, ay], [bx, by]] = [line[0], line.at(-1)]
  const length = Math.hypot(bx - ax, by - ay)
  let [far, at] = [0, 0]
  for (let i = 1; i < line.length - 1; i++) {
    const [x, y] = line[i]
    const off =
      length < 1e-6
        ? Math.hypot(x - ax, y - ay)
        : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length
    if (off > far) [far, at] = [off, i]
  }
  if (far <= tolerance) return [line[0], line.at(-1)]
  return [
    ...simplify(line.slice(0, at + 1), tolerance).slice(0, -1),
    ...simplify(line.slice(at), tolerance),
  ]
}

/** One compact path with relative steps in hundredths of a mm; y points down, as in SVG. */
function toPath(lines, tolerance) {
  const print = (n) => String(n)
  return lines
    .map((line) => {
      const points = simplify(line, tolerance).map(([x, y]) => [
        Math.round(x * 100),
        Math.round(-y * 100),
      ])
      const steps = points.slice(1).map(([x, y], i) => [x - points[i][0], y - points[i][1]])
      return `M${points[0].map(print).join(' ')}l${steps.map((step) => step.map(print).join(' ')).join(' ')}`.replaceAll(
        ' -',
        '-',
      )
    })
    .join('')
}

let partAnchors
const entries = Object.entries(VIEWS).map(([name, view]) => {
  const { anchors, ...drawing } = draw(view)
  partAnchors ??= anchors
  console.log(
    name.padEnd(11),
    drawing.box.join(' '),
    `${Math.round(JSON.stringify(drawing).length / 1024)} kB`,
  )
  return `  ${JSON.stringify(name)}: ${JSON.stringify(drawing)},`
})
await writeFile(
  join(folder, 'drawings/views.data.ts'),
  `/* Generated by scripts/generate-controller-drawings.mjs from the 3D model. Do not edit. */
/* prettier-ignore */

/** Every view in mm, with y pointing down; path data is in hundredths of a mm. */
export const VIEWS = {
${entries.join('\n')}
} as const

/** A visible spot on every part of the exploded view. */
export const PART_ANCHORS = ${JSON.stringify(partAnchors)} as const
`,
)
