import { parentPort, workerData } from 'node:worker_threads'

import { LIGHT } from './shapes.mjs'

/*
 * Follows light through one room and says how bright every vertex is. It runs in several workers;
 * each takes its share of the vertices.
 */

const BOUNCES = 3
const NEAR = 1e-3
const LAMPS_AT_ONCE = 5

/** Triangles sorted into boxes, so a ray only meets the few that lie on its way. */
function buildTree({ corners, colors }) {
  const count = corners.length / 9
  const order = Uint32Array.from({ length: count }, (_, i) => i)
  const middle = (triangle, axis) =>
    corners[triangle * 9 + axis] +
    corners[triangle * 9 + 3 + axis] +
    corners[triangle * 9 + 6 + axis]
  const nodes = []
  const split = (start, end) => {
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    for (let i = start; i < end; i++) {
      for (let k = 0; k < 9; k++) {
        const value = corners[order[i] * 9 + k]
        box[k % 3] = Math.min(box[k % 3], value)
        box[(k % 3) + 3] = Math.max(box[(k % 3) + 3], value)
      }
    }
    const node = { box, start, end, left: null, right: null }
    nodes.push(node)
    if (end - start <= 4) return node
    const sides = [0, 1, 2].map((axis) => box[axis + 3] - box[axis])
    const axis = sides.indexOf(Math.max(...sides))
    order.subarray(start, end).sort((a, b) => middle(a, axis) - middle(b, axis))
    const half = (start + end) >> 1
    node.left = split(start, half)
    node.right = split(half, end)
    return node
  }
  const root = split(0, count)

  const stack = []
  /** The nearest triangle on the way, or -1. With `any`, the first one that is found. */
  const hit = (ox, oy, oz, dx, dy, dz, limit, any) => {
    const [ix, iy, iz] = [1 / dx, 1 / dy, 1 / dz]
    let best = -1
    hit.distance = limit
    stack.length = 0
    stack.push(root)
    while (stack.length) {
      const node = stack.pop()
      const b = node.box
      const x0 = (b[0] - ox) * ix
      const x1 = (b[3] - ox) * ix
      const y0 = (b[1] - oy) * iy
      const y1 = (b[4] - oy) * iy
      const z0 = (b[2] - oz) * iz
      const z1 = (b[5] - oz) * iz
      const enter = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0)
      const leave = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), hit.distance)
      if (enter > leave) continue
      if (node.left) {
        stack.push(node.left, node.right)
        continue
      }
      for (let i = node.start; i < node.end; i++) {
        const c = order[i] * 9
        const ax = corners[c]
        const ay = corners[c + 1]
        const az = corners[c + 2]
        const ux = corners[c + 3] - ax
        const uy = corners[c + 4] - ay
        const uz = corners[c + 5] - az
        const vx = corners[c + 6] - ax
        const vy = corners[c + 7] - ay
        const vz = corners[c + 8] - az
        const px = dy * vz - dz * vy
        const py = dz * vx - dx * vz
        const pz = dx * vy - dy * vx
        const det = ux * px + uy * py + uz * pz
        if (Math.abs(det) < 1e-12) continue
        const tx = ox - ax
        const ty = oy - ay
        const tz = oz - az
        const u = (tx * px + ty * py + tz * pz) / det
        if (u < 0 || u > 1) continue
        const qx = ty * uz - tz * uy
        const qy = tz * ux - tx * uz
        const qz = tx * uy - ty * ux
        const v = (dx * qx + dy * qy + dz * qz) / det
        if (v < 0 || u + v > 1) continue
        const t = (vx * qx + vy * qy + vz * qz) / det
        if (t <= NEAR || t >= hit.distance) continue
        hit.distance = t
        best = order[i]
        if (any) return best
      }
    }
    return best
  }
  return { hit, colors, corners }
}

let seed = 1
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const { light: name, tree: data, points, normals, from, to, paths } = workerData
const light = LIGHT[name]
const tree = buildTree(data)
seed = from * 7919 + 1

const sun = light.sun && {
  color: light.sun.color,
  towards: light.sun.towards.map((value) => value / Math.hypot(...light.sun.towards)),
}

/** Light that arrives here straight from the sun and the lamps. */
function direct(p, n, out) {
  out[0] = out[1] = out[2] = 0
  if (sun) {
    const [x, y, z] = sun.towards.map((value) => value + (random() - 0.5) * 0.035)
    const facing = n[0] * x + n[1] * y + n[2] * z
    if (facing > 0 && tree.hit(...p, x, y, z, 100, true) < 0) {
      for (let k = 0; k < 3; k++) out[k] += (sun.color[k] * facing) / Math.PI
    }
  }
  // a few lamps by chance stand for all of them
  const picks = Math.min(LAMPS_AT_ONCE, light.lamps.length)
  const share = light.lamps.length / picks
  const first = Math.floor(random() * light.lamps.length)
  const stride = Math.max(1, Math.floor(share))
  for (let pick = 0; pick < picks; pick++) {
    const lamp = light.lamps[(first + pick * stride) % light.lamps.length]
    const [x, y, z] = lamp.at.map((value, k) => value + (random() - 0.5) * 2 * lamp.size - p[k])
    const far = Math.hypot(x, y, z)
    const [dx, dy, dz] = [x / far, y / far, z / far]
    const facing = n[0] * dx + n[1] * dy + n[2] * dz
    if (facing <= 0) continue
    // a cone shines down and is soft at its edge
    const inside = lamp.cone ? Math.min(1, Math.max(0, (dy - lamp.cone) / 0.3)) : 1
    if (inside === 0) continue
    // a lamp that is itself in the room must not stand in its own light
    if (tree.hit(...p, dx, dy, dz, far - (lamp.glows ? lamp.size * 1.9 : 0.01), true) >= 0) continue
    const strength = (share * lamp.power * inside * facing) / Math.PI / Math.max(far * far, 0.03)
    for (let k = 0; k < 3; k++) out[k] += strength * lamp.color[k]
  }
}

/** A direction over the surface; steep ones are more likely, as they carry more light. */
function scatter(n) {
  const angle = random() * Math.PI * 2
  const height = random() * 2 - 1
  const flat = Math.sqrt(1 - height * height)
  const d = [n[0] + flat * Math.cos(angle), n[1] + flat * Math.sin(angle), n[2] + height]
  const length = Math.hypot(...d) || 1
  return d.map((value) => value / length)
}

const result = new Float32Array((to - from) * 3)
const straight = [0, 0, 0]
for (let vertex = from; vertex < to; vertex++) {
  const n0 = [normals[vertex * 3], normals[vertex * 3 + 1], normals[vertex * 3 + 2]]
  const p0 = [0, 1, 2].map((k) => points[vertex * 3 + k] + n0[k] * 0.008)
  const sum = [0, 0, 0]
  for (let path = 0; path < paths; path++) {
    let [p, n] = [p0, n0]
    const carried = [1, 1, 1]
    for (let bounce = 0; bounce <= BOUNCES; bounce++) {
      direct(p, n, straight)
      for (let k = 0; k < 3; k++) sum[k] += carried[k] * straight[k]
      if (bounce === BOUNCES) break
      const d = scatter(n)
      const triangle = tree.hit(...p, ...d, 200, false)
      if (triangle < 0) {
        const sky = light.sky(d[1])
        for (let k = 0; k < 3; k++) sum[k] += carried[k] * sky[k]
        break
      }
      const far = tree.hit.distance
      const c = triangle * 9
      const [a, b, e] = [0, 3, 6].map((o) => [0, 1, 2].map((k) => tree.corners[c + o + k]))
      const u = b.map((value, k) => value - a[k])
      const v = e.map((value, k) => value - a[k])
      let normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      const length = Math.hypot(...normal) || 1
      const side = normal[0] * d[0] + normal[1] * d[1] + normal[2] * d[2] > 0 ? -1 : 1
      normal = normal.map((value) => (value / length) * side)
      p = p.map((value, k) => value + d[k] * far + normal[k] * 0.002)
      n = normal
      for (let k = 0; k < 3; k++) carried[k] *= tree.colors[triangle * 3 + k]
    }
  }
  result.set(
    sum.map((value) => value / paths),
    (vertex - from) * 3,
  )
}
parentPort.postMessage({ from, result }, [result.buffer])
