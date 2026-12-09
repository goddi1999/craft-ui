import { gaussian, seeded, type Random } from './point-cloud-morph.math'
import type { PointCloud, PointCloudShape } from './point-cloud-morph.types'

type Vec = readonly [number, number, number]

/** Collects candidate points; `finish` samples exactly `count` of them and centres the scene. */
class Builder {
  xyz: number[] = []
  tone: number[] = []
  hotspots: [number, number, number, number][] = []

  readonly random: Random

  constructor(random: Random) {
    this.random = random
  }

  point(x: number, y: number, z: number, tone = 0) {
    this.xyz.push(x, y, z)
    this.tone.push(tone)
  }

  /** A straight run of points, `density` per unit, each nudged by `jitter`. */
  line(a: Vec, b: Vec, density = 90, jitter = 0.004, tone = 0) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const count = Math.max(2, Math.round(length * density))
    for (let index = 0; index <= count; index += 1) {
      const t = index / count
      this.point(
        a[0] + (b[0] - a[0]) * t + gaussian(this.random) * jitter,
        a[1] + (b[1] - a[1]) * t + gaussian(this.random) * jitter,
        a[2] + (b[2] - a[2]) * t + gaussian(this.random) * jitter,
        tone,
      )
    }
  }

  /** The twelve edges of a box. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, density = 90) {
    for (const y of [y0, y1]) this.rect(x0, x1, y, z0, z1, density)
    for (const x of [x0, x1]) for (const z of [z0, z1]) this.line([x, y0, z], [x, y1, z], density)
  }

  /** A flat rectangle's outline at height `y`. */
  rect(x0: number, x1: number, y: number, z0: number, z1: number, density = 90) {
    this.line([x0, y, z0], [x1, y, z0], density)
    this.line([x1, y, z0], [x1, y, z1], density)
    this.line([x1, y, z1], [x0, y, z1], density)
    this.line([x0, y, z1], [x0, y, z0], density)
  }

  /** A soft ball of points, glowing when `tone` is 1. */
  cluster(at: Vec, spread: number, count: number, tone = 1) {
    for (let index = 0; index < count; index += 1) {
      this.point(
        at[0] + gaussian(this.random) * spread,
        at[1] + gaussian(this.random) * spread,
        at[2] + gaussian(this.random) * spread,
        tone,
      )
    }
    if (tone) this.hotspots.push([at[0], at[1], at[2], spread * 3])
  }

  finish(count: number, arrive: PointCloud['arrive']): PointCloud {
    const total = this.tone.length
    // centre on the bounding box and fit every scene to the same radius
    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (let index = 0; index < total; index += 1) {
      for (let axis = 0; axis < 3; axis += 1) {
        const value = this.xyz[index * 3 + axis]
        min[axis] = Math.min(min[axis], value)
        max[axis] = Math.max(max[axis], value)
      }
    }
    const centre = min.map((low, axis) => (low + max[axis]) / 2)
    let radius = 0
    for (let index = 0; index < total; index += 1) {
      radius = Math.max(
        radius,
        Math.hypot(
          this.xyz[index * 3] - centre[0],
          this.xyz[index * 3 + 1] - centre[1],
          this.xyz[index * 3 + 2] - centre[2],
        ),
      )
    }
    const fit = 1.35 / radius

    // pick `count` candidates spread evenly over the list (shuffled), repeating when short
    const order = Array.from({ length: total }, (_, index) => index)
    for (let index = total - 1; index > 0; index -= 1) {
      const swap = Math.floor(this.random() * (index + 1))
      ;[order[index], order[swap]] = [order[swap], order[index]]
    }
    const positions = new Float32Array(count * 3)
    const tone = new Uint8Array(count)
    for (let index = 0; index < count; index += 1) {
      const from = order[index % total]
      const repeat = index >= total ? 0.006 : 0
      for (let axis = 0; axis < 3; axis += 1) {
        positions[index * 3 + axis] =
          (this.xyz[from * 3 + axis] - centre[axis]) * fit + gaussian(this.random) * repeat
      }
      tone[index] = this.tone[from]
    }
    sortBySpace(positions, tone)
    const hotspots = this.hotspots.map(
      ([x, y, z, r]) =>
        [(x - centre[0]) * fit, (y - centre[1]) * fit, (z - centre[2]) * fit, r * fit] as [
          number,
          number,
          number,
          number,
        ],
    )
    return { positions, tone, hotspots, arrive }
  }
}

/** Spreads the 10 low bits of `value` out to every third bit, for a Morton code. */
function spread(value: number) {
  let v = value & 0x3ff
  v = (v | (v << 16)) & 0x030000ff
  v = (v | (v << 8)) & 0x0300f00f
  v = (v | (v << 4)) & 0x030c30c3
  v = (v | (v << 2)) & 0x09249249
  return v
}

/**
 * Orders points along a Z-order (Morton) curve through the scene's box. Every scene is ordered the
 * same way, so point i sits in roughly the same part of space in each, and a morph moves points a
 * short way instead of across the scene (which would pull the midpoint into one round blob).
 */
function sortBySpace(positions: Float32Array, tone: Uint8Array) {
  const count = tone.length
  const low = [Infinity, Infinity, Infinity]
  const high = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < count; i += 1) {
    for (let axis = 0; axis < 3; axis += 1) {
      low[axis] = Math.min(low[axis], positions[i * 3 + axis])
      high[axis] = Math.max(high[axis], positions[i * 3 + axis])
    }
  }
  const cell = (i: number, axis: number) =>
    Math.round(((positions[i * 3 + axis] - low[axis]) / (high[axis] - low[axis] || 1)) * 1023)
  const codes = new Float64Array(count)
  for (let i = 0; i < count; i += 1) {
    // y is the slowest-changing axis, so scenes line up floor by floor
    codes[i] = spread(cell(i, 0)) | (spread(cell(i, 2)) << 1) | (spread(cell(i, 1)) << 2)
    codes[i] = codes[i] >>> 0
  }
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => codes[a] - codes[b])
  const xyz = positions.slice()
  const tones = tone.slice()
  order.forEach((from, to) => {
    positions[to * 3] = xyz[from * 3]
    positions[to * 3 + 1] = xyz[from * 3 + 1]
    positions[to * 3 + 2] = xyz[from * 3 + 2]
    tone[to] = tones[from]
  })
}

/** Points that drip down a wall from its top, bunched into vertical streaks, like a lidar scan. */
function streaks(b: Builder, a: Vec, c: Vec, height: number, count: number) {
  const runs = Array.from({ length: 18 }, () => b.random())
  for (let index = 0; index < count; index += 1) {
    const run = runs[Math.floor(b.random() * runs.length)]
    const u = run + gaussian(b.random) * 0.012
    const y = height * Math.sqrt(b.random())
    b.point(a[0] + (c[0] - a[0]) * u, y, a[2] + (c[2] - a[2]) * u)
  }
}

/** Two blocks with railed roofs, a courtyard, glass mullions, stairs and a canopy: a lidar scan. */
function building(random: Random, count: number) {
  const b = new Builder(random)
  const [x0, x1, z0, z1, h] = [-1.1, 1.1, -0.6, 0.6, 0.55]
  b.box(x0, x1, 0, h, z0, z1, 110)
  b.box(0.4, x1, h, 0.7, z0, z1, 110)
  // railings round both roofs, with posts
  b.rect(x0, 0.4, h + 0.07, z0, z1, 70)
  for (let x = x0; x <= 0.4; x += 0.1) {
    b.line([x, h, z0], [x, h + 0.07, z0], 300)
    b.line([x, h, z1], [x, h + 0.07, z1], 300)
  }
  b.rect(0.4, x1, 0.77, z0, z1, 70)
  // the courtyard cut into the roof
  b.box(-0.45, 0.05, 0.3, h, -0.32, 0.22, 100)
  // floor line and mullions on the two facades that face the camera
  b.rect(x0, x1, h / 2, z0, z1, 60)
  for (let x = x0; x <= x1 + 1e-6; x += 0.14) b.line([x, 0, z1], [x, h, z1], 70)
  for (let z = z0; z <= z1 + 1e-6; z += 0.14) b.line([x1, 0, z], [x1, h, z], 70)
  streaks(b, [x0, 0, z1], [x1, 0, z1], h, 2200)
  streaks(b, [x1, 0, z0], [x1, 0, z1], h, 1100)
  // the roof, noisy like a scan
  for (let index = 0; index < 2600; index += 1) {
    const x = x0 + random() * (x1 - x0)
    const z = z0 + random() * (z1 - z0)
    if (x > -0.45 && x < 0.05 && z > -0.32 && z < 0.22) continue
    b.point(x, (x > 0.4 ? 0.7 : h) + gaussian(random) * 0.006, z)
  }
  // stairs down the front, and a canopy on two posts over the door
  for (let step = 0; step < 10; step += 1) {
    const t = step / 10
    const x = -0.62 + t * 0.34
    const y = h - t * h
    b.line([x, y, z1 + 0.02], [x + 0.034, y, z1 + 0.02], 300)
    b.line([x + 0.034, y, z1 + 0.02], [x + 0.034, y - h / 10, z1 + 0.02], 300)
  }
  b.rect(-0.1, 0.3, 0.3, z1, z1 + 0.4, 90)
  b.line([-0.1, 0, z1 + 0.4], [-0.1, 0.3, z1 + 0.4], 120)
  b.line([0.3, 0, z1 + 0.4], [0.3, 0.3, z1 + 0.4], 120)
  b.cluster([1.08, 0.12, 0.5], 0.04, 260)
  return b.finish(count, 'cloud')
}

/** Nine floors of rooms on a column grid, two warm spots in blue, and a streak of light. */
function tower(random: Random, count: number) {
  const b = new Builder(random)
  const [x0, x1, z0, z1] = [-0.6, 0.6, -0.42, 0.42]
  const floors = 9
  const storey = 0.2
  for (let floor = 0; floor <= floors; floor += 1) {
    const y = floor * storey
    b.rect(x0, x1, y, z0, z1, 85)
    if (floor === floors) continue
    // room partitions, a different plan on every floor
    for (let x = x0 + 0.2; x < x1 - 0.05; x += 0.2) {
      if (random() < 0.45) b.line([x, y, z0], [x, y + storey * 0.85, z0], 80)
      if (random() < 0.45) b.line([x, y + 0.001, z0], [x, y + 0.001, z1], 70)
    }
    for (let z = z0 + 0.21; z < z1 - 0.05; z += 0.21) {
      if (random() < 0.5) b.line([x0, y + 0.001, z], [x1, y + 0.001, z], 60)
    }
  }
  for (let x = x0; x <= x1 + 1e-6; x += 0.2) {
    b.line([x, 0, z1], [x, floors * storey, z1], 70)
    b.line([x, 0, z0], [x, floors * storey, z0], 45)
  }
  for (let z = z0; z <= z1 + 1e-6; z += 0.21) {
    b.line([x0, 0, z], [x0, floors * storey, z], 45)
    b.line([x1, 0, z], [x1, floors * storey, z], 70)
  }
  for (let index = 0; index < 1400; index += 1) {
    b.point(x0 + random() * (x1 - x0), random() * floors * storey, z0 + random() * (z1 - z0))
  }
  b.cluster([-0.28, 1.4, 0.3], 0.07, 520)
  b.cluster([0.08, 0.96, 0.3], 0.06, 420)
  b.line([-0.1, 1.04, 0.43], [0.42, 1.2, 0.43], 900, 0.003, 1)
  return b.finish(count, 'cloud')
}

/** A long hall under a truss roof, with a ramp of dense parallel lines inside. */
function hall(random: Random, count: number) {
  const b = new Builder(random)
  const [x0, x1, z0, z1, wall, ridge] = [-1.1, 1.1, -0.55, 0.55, 0.45, 0.8]
  b.box(x0, x1, 0, wall, z0, z1, 100)
  b.line([x0, ridge, 0], [x1, ridge, 0], 100)
  for (let x = x0; x <= x1 + 1e-6; x += 0.2) {
    b.line([x, wall, z0], [x, ridge, 0], 110)
    b.line([x, ridge, 0], [x, wall, z1], 110)
    b.line([x, wall, z0], [x, wall, z1], 70)
    b.line([x, wall, 0], [x, ridge, 0], 110)
    b.line([x, wall, z0 / 2], [x, (wall + ridge) / 2, z0 / 2], 110)
    b.line([x, wall, z1 / 2], [x, (wall + ridge) / 2, z1 / 2], 110)
    b.line([x, 0, z1], [x, wall, z1], 60)
  }
  // purlins along the roof slopes
  for (const t of [0.33, 0.66]) {
    b.line(
      [x0, wall + (ridge - wall) * t, z0 * (1 - t)],
      [x1, wall + (ridge - wall) * t, z0 * (1 - t)],
      80,
    )
    b.line(
      [x0, wall + (ridge - wall) * t, z1 * (1 - t)],
      [x1, wall + (ridge - wall) * t, z1 * (1 - t)],
      80,
    )
  }
  // the ramp: many close parallel lines rising into the hall
  for (let x = -0.45; x <= 0.45; x += 0.028) {
    b.line([x, 0.04, 0.5], [x, 0.42, -0.25], 110, 0.002)
  }
  for (let index = 0; index < 1800; index += 1) {
    const side = random() < 0.6
    b.point(
      side ? x0 + random() * (x1 - x0) : x0 + gaussian(random) * 0.01,
      wall * random() ** 1.6,
      side ? z1 + gaussian(random) * 0.01 : z0 + random() * (z1 - z0),
    )
  }
  b.cluster([-1.35, 0.08, 0.35], 0.07, 260, 0)
  b.cluster([-0.95, 0.25, 0.52], 0.035, 160)
  return b.finish(count, 'rain')
}

/** A dotted height field with three peaks, inside a ring of ticks. */
function terrain(random: Random, count: number) {
  const b = new Builder(random)
  const peak = (x: number, z: number, cx: number, cz: number, r: number) =>
    Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * r * r))
  const grid = 86
  for (let i = 0; i < grid; i += 1) {
    for (let j = 0; j < grid; j += 1) {
      const x = -1 + (2 * i) / (grid - 1)
      const z = -1 + (2 * j) / (grid - 1)
      const y =
        0.72 * peak(x, z, -0.32, -0.1, 0.26) +
        0.78 * peak(x, z, 0.1, -0.35, 0.22) +
        0.4 * peak(x, z, 0.55, 0.05, 0.26) +
        0.05 * Math.sin(x * 7.3 + z * 3.1) * Math.cos(z * 5.7 - x * 2.3)
      b.point(x, Math.max(0, y), z)
    }
  }
  const ring = 1.5
  for (let index = 0; index < 720; index += 1) {
    const a = (index / 720) * Math.PI * 2
    b.point(Math.cos(a) * ring, 0, Math.sin(a) * ring)
  }
  for (let tick = 0; tick < 72; tick += 1) {
    const a = (tick / 72) * Math.PI * 2
    const long = tick % 6 === 0 ? 0.14 : 0.07
    b.line(
      [Math.cos(a) * ring, 0, Math.sin(a) * ring],
      [Math.cos(a) * (ring + long), 0, Math.sin(a) * (ring + long)],
      90,
      0,
    )
  }
  return b.finish(count, 'rain')
}

const BUILDERS: Record<PointCloudShape, (random: Random, count: number) => PointCloud> = {
  building,
  tower,
  hall,
  terrain,
}

/** Builds a scene of exactly `count` points; the same scene every time. */
export function buildShape(shape: PointCloudShape, count: number) {
  return BUILDERS[shape](seeded(shape.length * 7919 + count), count)
}
