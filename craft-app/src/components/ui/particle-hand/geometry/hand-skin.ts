import { toFinger, toHand, toPalm } from './distance'
import { BONE_COUNT, boneOf, FINGER_RIGS, FINGERS, FOREARM_BONE, PALM_BONE } from './hand-rig'
import { meshSurface } from './surface-net'

const CELL = 0.27
const BOX = { min: [-10.5, -13, -3.6], max: [8.5, 21.5, 3.2] } as const
const SMOOTHING_PASSES = 7

/** The resting hand: its triangles, and for every vertex the bones that carry it. */
export type HandSkin = {
  positions: Float32Array
  normals: Float32Array
  triangles: number[]
  /** `BONE_COUNT` shares per vertex, adding up to one. */
  weights: Float32Array
  /** Distance along the hand, in centimetres. The contour lines follow it. */
  along: Float32Array
  /** 0 where the arm ends, 1 at the fingertips. */
  reach: Float32Array
}

const smoothstep = (low: number, high: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)))
  return t * t * (3 - 2 * t)
}

const alongFinger = (finger: number, x: number, y: number, z: number) => {
  const { base, direction } = FINGER_RIGS[FINGERS[finger]]
  return (x - base.x) * direction.x + (y - base.y) * direction.y + (z - base.z) * direction.z
}

/** Writes the bone shares of one point, before smoothing. */
function weigh(weights: Float32Array, offset: number, x: number, y: number, z: number) {
  let finger = 0
  let nearest = Infinity
  for (let f = 0; f < FINGERS.length; f++) {
    const distance = toFinger(f, x, y, z)
    if (distance < nearest) {
      nearest = distance
      finger = f
    }
  }

  const { lengths, radii } = FINGER_RIGS[FINGERS[finger]]
  const s = alongFinger(finger, x, y, z)
  const isThumb = finger === 0
  const leaving = isThumb ? smoothstep(-0.4, 3.4, s) : smoothstep(-0.9, 1, s)
  // Skin that belongs to the palm stays with it, even next to a finger.
  const owned = leaving * (1 - smoothstep(-0.2, 0.9, nearest - toPalm(x, y, z)))
  const first = smoothstep(-radii[1] * 0.8, radii[1] * 0.8, s - lengths[0])
  const second = smoothstep(-radii[2] * 0.8, radii[2] * 0.8, s - lengths[0] - lengths[1])

  weights[offset + boneOf(finger, 0)] = owned * (1 - first)
  weights[offset + boneOf(finger, 1)] = owned * first * (1 - second)
  weights[offset + boneOf(finger, 2)] = owned * first * second

  const arm = 1 - smoothstep(-2.2, 1.4, y)
  weights[offset + PALM_BONE] = (1 - owned) * (1 - arm)
  weights[offset + FOREARM_BONE] = (1 - owned) * arm
}

/** Averages every vertex with its neighbours, so skin stretches over a joint instead of tearing. */
function smooth(weights: Float32Array, triangles: number[]) {
  const count = weights.length / BONE_COUNT
  const sums = new Float32Array(weights.length)
  const degree = new Float32Array(count)
  for (let pass = 0; pass < SMOOTHING_PASSES; pass++) {
    sums.set(weights)
    degree.fill(1)
    for (let i = 0; i < triangles.length; i += 3)
      for (let e = 0; e < 3; e++) {
        const a = triangles[i + e]
        const b = triangles[i + ((e + 1) % 3)]
        degree[a]++
        for (let k = 0; k < BONE_COUNT; k++) sums[a * BONE_COUNT + k] += weights[b * BONE_COUNT + k]
      }
    for (let v = 0; v < count; v++)
      for (let k = 0; k < BONE_COUNT; k++)
        weights[v * BONE_COUNT + k] = sums[v * BONE_COUNT + k] / degree[v]
  }
}

export function buildHandSkin(): HandSkin {
  const surface = meshSurface(toHand, BOX, CELL)
  const positions = new Float32Array(surface.positions)
  const count = positions.length / 3
  const normals = new Float32Array(positions.length)
  const weights = new Float32Array(count * BONE_COUNT)
  const along = new Float32Array(count)
  const reach = new Float32Array(count)
  const e = 0.05

  for (let v = 0; v < count; v++) {
    const [x, y, z] = positions.subarray(v * 3, v * 3 + 3)
    const nx = toHand(x + e, y, z) - toHand(x - e, y, z)
    const ny = toHand(x, y + e, z) - toHand(x, y - e, z)
    const nz = toHand(x, y, z + e) - toHand(x, y, z - e)
    const length = Math.hypot(nx, ny, nz) || 1
    normals.set([nx / length, ny / length, nz / length], v * 3)
    weigh(weights, v * BONE_COUNT, x, y, z)
  }
  smooth(weights, surface.triangles)

  for (let v = 0; v < count; v++) {
    const [x, y, z] = positions.subarray(v * 3, v * 3 + 3)
    const palmReach = 0.1 + 0.48 * smoothstep(-12, 9, y)
    let carried = 0
    for (let f = 0; f < FINGERS.length; f++) {
      const { base, lengths } = FINGER_RIGS[FINGERS[f]]
      let share = 0
      for (let j = 0; j < 3; j++) share += weights[v * BONE_COUNT + boneOf(f, j)]
      const s = alongFinger(f, x, y, z)
      carried += share
      along[v] += share * (base.y + s)
      reach[v] += share * (0.58 + 0.42 * smoothstep(0, lengths[0] + lengths[1] + lengths[2], s))
    }
    along[v] += (1 - carried) * y
    reach[v] += (1 - carried) * palmReach
  }

  return { positions, normals, triangles: surface.triangles, weights, along, reach }
}
