/** A small seeded random (LCG), so every visit builds the same scenes. */
export function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export type Random = ReturnType<typeof seeded>

/** A normally distributed sample (Box–Muller). */
export function gaussian(random: Random) {
  const u = Math.max(random(), 1e-9)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random())
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Strong in-out (quartic): slow to leave, fast through the middle, soft landing. */
export const easeInOut = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - (-2 * t + 2) ** 4 / 2)

/** Strong ease-out (quartic) for the scan. */
export const easeOut = (t: number) => 1 - (1 - t) ** 4

/** sin²(πt): 0 at both ends, 1 in the middle, smooth (zero slope) at the ends. */
export const bell = (t: number) => Math.sin(Math.PI * t) ** 2

export type Camera = {
  yaw: number
  pitch: number
  distance: number
  focal: number
  cx: number
  cy: number
}

/**
 * Orbit projection. The scene turns by `yaw` about the vertical axis, then tips by `pitch` towards
 * the camera, which sits `distance` away on +z looking at the origin. Writes screen x, y and the
 * depth along the view axis into `out`; returns false behind the camera.
 */
export function project(
  x: number,
  y: number,
  z: number,
  camera: Camera,
  out: Float32Array,
  at: number,
) {
  const cy = Math.cos(camera.yaw)
  const sy = Math.sin(camera.yaw)
  const x1 = x * cy - z * sy
  const z1 = x * sy + z * cy
  const cp = Math.cos(camera.pitch)
  const sp = Math.sin(camera.pitch)
  const y2 = y * cp - z1 * sp
  const z2 = y * sp + z1 * cp
  const depth = camera.distance - z2
  if (depth < 0.1) return false
  const scale = camera.focal / depth
  out[at] = camera.cx + x1 * scale
  out[at + 1] = camera.cy - y2 * scale
  out[at + 2] = depth
  return true
}
