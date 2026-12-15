import { FINGER_RIGS, FINGERS } from './hand-rig'

/** A rounded bone: a segment with a radius at each end, optionally pinched in the middle. */
type Bone = {
  from: readonly [number, number, number]
  to: readonly [number, number, number]
  radii: readonly [number, number]
  waist: number
}

const bone = (from: Bone['from'], to: Bone['to'], radii: Bone['radii'], waist = 0): Bone => ({
  from,
  to,
  radii,
  waist,
})

const FOREARM_END = -13

const PALM_BONES: Bone[] = [
  // Bones of the palm, one behind each finger.
  ...FINGERS.slice(1).map((finger, i) => {
    const { base, radii } = FINGER_RIGS[finger]
    return bone([-1.35 + i * 0.95, 0.6, 0], [base.x, base.y, base.z - 0.1], [1.35, radii[0] + 0.1])
  }),
  // The pads at the base of the thumb and along the outer edge.
  bone([-1.3, 1.2, -0.8], [-3.2, 4.4, -1.1], [1.45, 1.3]),
  bone([1.9, 1, -0.7], [2.9, 6.2, -0.6], [1.35, 1.15]),
  // The forearm is two bones side by side, which makes it oval.
  bone([-1.05, 0.8, 0], [-1.75, FOREARM_END, 0], [1.5, 2.3]),
  bone([1.15, 0.8, 0], [1.75, FOREARM_END, 0], [1.45, 2.2]),
]

const FINGER_BONES: Bone[][] = FINGERS.map((finger) => {
  const { base, direction, lengths, radii } = FINGER_RIGS[finger]
  let along = 0
  return lengths.map((length, j) => {
    const from = base.clone().addScaledVector(direction, along)
    along += length
    const to = base.clone().addScaledVector(direction, along)
    return bone([from.x, from.y, from.z], [to.x, to.y, to.z], [radii[j], radii[j + 1]], 0.03)
  })
})

function toBone({ from, to, radii, waist }: Bone, x: number, y: number, z: number) {
  const bx = to[0] - from[0]
  const by = to[1] - from[1]
  const bz = to[2] - from[2]
  const px = x - from[0]
  const py = y - from[1]
  const pz = z - from[2]
  const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)))
  const radius = radii[0] + (radii[1] - radii[0]) * t - waist * Math.sin(Math.PI * t)
  const dx = px - bx * t
  const dy = py - by * t
  const dz = pz - bz * t
  // This runs millions of times while the hand is built, and Math.hypot is far slower.
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - radius
}

/** The smaller of two distances, with the seam filled in over `blend` centimetres. */
function join(a: number, b: number, blend: number) {
  const h = Math.max(blend - Math.abs(a - b), 0) / blend
  return Math.min(a, b) - h * h * blend * 0.25
}

function joinAll(bones: Bone[], blend: number, x: number, y: number, z: number) {
  let nearest = 1e3
  for (const each of bones) nearest = join(nearest, toBone(each, x, y, z), blend)
  return nearest
}

export const toFinger = (finger: number, x: number, y: number, z: number) =>
  joinAll(FINGER_BONES[finger], 0.3, x, y, z)

export const toPalm = (x: number, y: number, z: number) => joinAll(PALM_BONES, 1.1, x, y, z)

/** Signed distance to the skin of the resting hand: negative inside. */
export function toHand(x: number, y: number, z: number) {
  let fingers = 1e3
  for (let f = 1; f < FINGER_BONES.length; f++) fingers = join(fingers, toFinger(f, x, y, z), 0.12)
  const hand = join(toPalm(x, y, z), fingers, 0.7)
  // The arm is cut off flat, where it has already faded out.
  return Math.max(join(hand, toFinger(0, x, y, z), 1), FOREARM_END + 1 - y)
}
