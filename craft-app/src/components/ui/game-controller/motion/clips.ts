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

const numbers = (name: string, duration: number, pose: (time: number) => number) =>
  new THREE.NumberKeyframeTrack(name, times(duration), times(duration).map(pose))

const vectors = (name: string, duration: number, pose: (time: number) => THREE.Vector3) =>
  new THREE.VectorKeyframeTrack(
    name,
    times(duration),
    times(duration).flatMap((time) => pose(time).toArray()),
  )

const restOf = (root: THREE.Object3D, name: string) => root.getObjectByName(name)!.position.clone()

// --- apart: every part leaves along its own axis, one after the other ----------------------------
const APART = {
  duration: 1.25,
  move: 0.62,
  overshoot: 1.1,
  /** Part, the way it goes, and the moment it sets off. What lies deepest leaves first. */
  whole: [
    ['port', [0, 0.16, 0], 0.02],
    ['wellL', [0, 0, 0.14], 0.08],
    ['wellR', [0, 0, 0.14], 0.1],
    ['dish', [0, 0, 0.14], 0.12],
    ['stickL', [0, 0, 0.4], 0.16],
    ['stickR', [0, 0, 0.4], 0.2],
    ['pad', [0, 0, 0.3], 0.22],
    ['home', [0, 0, 0.22], 0.14],
    ['menuL', [0, 0, 0.18], 0.17],
    ['menuR', [0, 0, 0.18], 0.19],
    ['buttonC', [0, 0, 0.3], 0.22],
    ['buttonA', [0, 0, 0.3], 0.25],
    ['buttonD', [0, 0, 0.3], 0.28],
    ['buttonB', [0, 0, 0.3], 0.31],
  ],
  /** The left side is mirrored, so +X is outwards on both. */
  perSide: [
    ['grip', [0.2, -0.16, 0], 0],
    ['bumper', [0.04, 0.2, 0], 0.05],
    ['trigger', [0.06, 0.3, -0.16], 0.1],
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
    const rest = restOf(root, name)
    const offset = new THREE.Vector3(...way)
    return vectors(`${name}.position`, APART.duration, (time) => {
      const share = span(time, start, APART.move)
      return rest.clone().addScaledVector(offset, share > 0 ? overshoot(share, APART.overshoot) : 0)
    })
  })
  return new THREE.AnimationClip('apart', APART.duration, tracks)
}

// --- playing: a round of inputs that loops ------------------------------------------------------
const PLAYING = {
  duration: 2.4,
  /** How far a stick leans, in radians, and how long the left one takes for a full circle. */
  lean: 0.36,
  circle: 1.2,
  /** The right stick flicks: [time, across, up], each a quick push and a springy way back. */
  flicks: [
    [0.35, 1, 0.3],
    [1.5, -0.8, -0.6],
  ],
  flick: { out: 0.07, back: 0.34 },
  /** A press is sudden; the button comes back more slowly. */
  press: { depth: 0.02, down: 0.035, up: 0.12 },
  presses: [
    ['A', 0.2],
    ['A', 0.5],
    ['B', 0.82],
    ['D', 1.38],
    ['A', 1.7],
    ['C', 2.02],
  ],
  /** The right trigger is squeezed and let go. */
  squeeze: { start: 0.95, pull: 0.12, hold: 0.22, release: 0.16, angle: 0.34 },
  /** The whole thing gives a little under the thumbs, a moment late. */
  give: { lag: 0.05, turn: 0.03 },
} as const

/** 0 to 1 and back: straight up in `rise`, eased down in `fall`. */
function pulse(time: number, start: number, rise: number, fall: number) {
  const since = time - start
  if (since <= 0 || since >= rise + fall) return 0
  return since < rise
    ? since / rise
    : 1 - ((since - rise) / fall) ** 2 * (3 - (2 * (since - rise)) / fall)
}

/** A flick of the right stick: thrown out, then swinging back past the middle once. */
function flickAt(time: number) {
  const { out, back } = PLAYING.flick
  let across = 0
  let up = 0
  for (const [start, x, y] of PLAYING.flicks) {
    const since = time - start
    if (since <= 0 || since >= out + back) continue
    const share = (since - out) / back
    const amount =
      since < out ? since / out : Math.exp(-share * 4.2) * Math.cos(share * Math.PI * 2.2)
    across += x * amount
    up += y * amount
  }
  return { across, up }
}

export function playingClip(root: THREE.Object3D) {
  const { duration, lean, circle, press, squeeze, give } = PLAYING
  const around = (time: number) => (time / circle) * Math.PI * 2
  const squeezed = (time: number) => {
    const since = time - squeeze.start
    if (since <= 0) return 0
    if (since < squeeze.pull) return since / squeeze.pull
    if (since < squeeze.pull + squeeze.hold) return 1
    return 1 - THREE.MathUtils.smoothstep(since - squeeze.pull - squeeze.hold, 0, squeeze.release)
  }
  const tracks: THREE.KeyframeTrack[] = [
    // pushing a stick to the right turns it around Y; pushing it up turns it around X, backwards
    numbers('stickL.rotation[y]', duration, (time) => lean * Math.cos(around(time))),
    numbers('stickL.rotation[x]', duration, (time) => -lean * Math.sin(around(time))),
    numbers('stickR.rotation[y]', duration, (time) => lean * flickAt(time).across),
    numbers('stickR.rotation[x]', duration, (time) => -lean * flickAt(time).up),
    numbers('triggerR.rotation[x]', duration, (time) => squeeze.angle * squeezed(time)),
    numbers(
      'rig.rotation[y]',
      duration,
      (time) => give.turn * Math.cos(around(time - give.lag)) * 0.6,
    ),
    numbers('rig.rotation[x]', duration, (time) => -give.turn * Math.sin(around(time - give.lag))),
    ...(['A', 'B', 'C', 'D'] as const).map((name) => {
      const rest = restOf(root, `button${name}`)
      const starts = PLAYING.presses.filter(([which]) => which === name).map(([, start]) => start)
      return vectors(`button${name}.position`, duration, (time) => {
        const down = Math.max(0, ...starts.map((start) => pulse(time, start, press.down, press.up)))
        return rest.clone().setZ(rest.z - press.depth * down)
      })
    }),
  ]
  return new THREE.AnimationClip('playing', duration, tracks)
}

// --- rumble: two bursts and a rest, looping ------------------------------------------------------
const RUMBLE = {
  duration: 1.7,
  /** [start, length] of each burst. */
  bursts: [
    [0.05, 0.36],
    [0.52, 0.24],
  ],
  /** Shakes a second, and how far the shell goes: sideways, and turning. */
  rate: 21,
  shift: 0.012,
  turn: 0.022,
  /** The sticks are loose: they wobble more, start late and go on after the shell is still. */
  sticks: { lag: 0.03, after: 0.3, lean: 0.11 },
} as const

/** How strong the motor runs at `time`: on at once, off at once. */
const motor = (time: number) =>
  RUMBLE.bursts.some(([start, length]) => time >= start && time < start + length) ? 1 : 0

/** What a loose part feels: the motor, a moment late, dying away after it stops. */
function loose(time: number) {
  const { lag, after } = RUMBLE.sticks
  return Math.max(
    0,
    ...RUMBLE.bursts.map(([start, length]) => {
      const since = time - start - lag
      if (since <= 0) return 0
      return since < length ? 1 : Math.exp((-(since - length) / after) * 4)
    }),
  )
}

export function rumbleClip() {
  const { duration, rate, shift, turn, sticks } = RUMBLE
  const shake = (time: number, offset = 0) => Math.sin(time * rate * Math.PI * 2 + offset)
  return new THREE.AnimationClip('rumble', duration, [
    numbers('rig.position[x]', duration, (time) => shift * motor(time) * shake(time)),
    numbers('rig.rotation[z]', duration, (time) => turn * motor(time) * shake(time, 1.2)),
    ...SIDES.flatMap((side, index) => [
      numbers(
        `stick${side}.rotation[y]`,
        duration,
        (time) => sticks.lean * loose(time) * shake(time * 0.5, index * 2),
      ),
      numbers(
        `stick${side}.rotation[x]`,
        duration,
        (time) => sticks.lean * 0.6 * loose(time) * shake(time * 0.5, index * 2 + 1.5),
      ),
    ]),
  ])
}
