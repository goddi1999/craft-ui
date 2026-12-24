import * as THREE from 'three'

/*
 * Each clip is written as a pose at a time and sampled into keyframes, so that any frame can be
 * worked out on its own. The times and amounts are named here, not scattered in the tracks.
 */
const RATE = 60
const SIDES = ['R', 'L'] as const

const times = (duration: number) =>
  Array.from({ length: Math.round(duration * RATE) + 1 }, (_, frame) => frame / RATE)

/** 0 before `start`, 1 after `start + length`. */
const span = (time: number, start: number, length: number) =>
  THREE.MathUtils.clamp((time - start) / length, 0, 1)

/** Runs past the end and comes back: the settle of something with a little weight. */
const overshoot = (share: number, amount: number) =>
  1 + (amount + 1) * (share - 1) ** 3 + amount * (share - 1) ** 2

/** Up and down in straight lines between -1 and 1, once per 1 of `phase`, starting at 0. */
const zigzag = (phase: number) => {
  const wrapped = phase - Math.floor(phase)
  return wrapped < 0.25 ? wrapped * 4 : wrapped < 0.75 ? 2 - wrapped * 4 : wrapped * 4 - 4
}

const numbers = (name: string, duration: number, pose: (time: number) => number) =>
  new THREE.NumberKeyframeTrack(name, times(duration), times(duration).map(pose))

const vectors = (name: string, duration: number, pose: (time: number) => THREE.Vector3) =>
  new THREE.VectorKeyframeTrack(
    name,
    times(duration),
    times(duration).flatMap((time) => pose(time).toArray()),
  )

// --- apart: every part leaves along its own axis, one after the other ----------------------------
const APART = {
  duration: 1.25,
  move: 0.62,
  overshoot: 1.1,
  /** Part, the way it goes, and the moment it sets off. What lies on top leaves first. */
  whole: [
    ['handle', [0, 0.34, 0], 0],
    ['hammer', [0, 0.46, 0], 0.06],
    ['cap', [0, 0, 0.56], 0.1],
    ['secondHand', [0, 0, 0.46], 0.14],
    ['minuteHand', [0, 0, 0.36], 0.18],
    ['hourHand', [0, 0, 0.26], 0.22],
    ['bezel', [0, 0, 0.66], 0.08],
    ['face', [0, 0, 0.12], 0.26],
    ['key', [0, 0, -0.3], 0.1],
    ['knob', [0, 0, -0.2], 0.14],
  ],
  /** The left side is mirrored, so +X is outwards on both. */
  perSide: [
    ['bell', [0.13, 0.22, 0], 0.03],
    ['foot', [0.1, -0.17, 0], 0.08],
  ],
} as const

export function apartClip(root: THREE.Object3D) {
  const moves = [
    ...APART.whole,
    ...SIDES.flatMap((side) =>
      APART.perSide.map(([name, ...rest]) => [`${name}${side}`, ...rest] as const),
    ),
  ]
  const tracks = moves.map(([name, way, start]) => {
    const rest = root.getObjectByName(name)!.position.clone()
    const offset = new THREE.Vector3(...way)
    return vectors(`${name}.position`, APART.duration, (time) => {
      const share = span(time, start, APART.move)
      return rest.clone().addScaledVector(offset, share > 0 ? overshoot(share, APART.overshoot) : 0)
    })
  })
  return new THREE.AnimationClip('apart', APART.duration, tracks)
}

// --- ticking: the second hand goes once around, a step a second ----------------------------------
const TICKING = {
  seconds: 60,
  /** A step is over in a moment; the thin hand runs a little past its mark and comes back. */
  step: 0.16,
  overshoot: 2.4,
} as const

export function tickingClip() {
  const { seconds, step, overshoot: past } = TICKING
  const mark = (Math.PI * 2) / seconds
  return new THREE.AnimationClip('ticking', seconds, [
    numbers('secondHand.rotation[z]', seconds, (time) => {
      const done = Math.min(seconds - 1, Math.floor(time))
      const share = span(time - done, 0, step)
      // clockwise is the negative way around Z
      return -mark * (done + (time >= seconds ? 1 : overshoot(share, past) * Math.sign(share)))
    }),
  ])
}

// --- ringing: the hammer flies between the bells, and the clock hops ---------------------------------
const RINGING = {
  duration: 1,
  /** Hits a second on each bell, and how far the hammer swings to reach one, in radians. */
  rate: 10,
  swing: 0.5,
  /** A struck bell jumps a little bigger and dies away. */
  bell: { grow: 0.07, decay: 26 },
  /** The case answers the hammer late, the other way; the handle later still. */
  rattle: { lag: 0.2, turn: 0.035, hop: 0.018 },
  handle: { lag: 0.45, turn: 0.05 },
  /** All the while it wanders a little on its feet. */
  wander: 0.05,
} as const

export function ringingClip(root: THREE.Object3D) {
  const { duration, rate, swing, bell, rattle, handle, wander } = RINGING
  const phase = (time: number) => time * rate
  /** Seconds since this bell was last struck. The right one is hit when the swing is at -1. */
  const since = (time: number, side: (typeof SIDES)[number]) => {
    const struck = side === 'R' ? 0.75 : 0.25
    const cycles = phase(time) - struck
    return (cycles - Math.floor(cycles)) / rate
  }
  const handleRest = root.getObjectByName('handle')!.rotation.z
  return new THREE.AnimationClip('ringing', duration, [
    // straight lines: the hammer is at full speed when it meets the bell
    numbers('hammer.rotation[z]', duration, (time) => swing * zigzag(phase(time))),
    ...SIDES.map((side) =>
      vectors(`bell${side}.scale`, duration, (time) =>
        new THREE.Vector3().setScalar(1 + bell.grow * Math.exp(-since(time, side) * bell.decay)),
      ),
    ),
    numbers('rig.rotation[z]', duration, (time) => -rattle.turn * zigzag(phase(time) - rattle.lag)),
    numbers(
      'rig.position[y]',
      duration,
      (time) => rattle.hop * Math.abs(zigzag(phase(time) - rattle.lag)),
    ),
    numbers(
      'handle.rotation[z]',
      duration,
      (time) => handleRest - handle.turn * zigzag(phase(time) - handle.lag),
    ),
    numbers(
      'rig.rotation[y]',
      duration,
      (time) => wander * Math.sin((time / duration) * Math.PI * 2),
    ),
  ])
}
