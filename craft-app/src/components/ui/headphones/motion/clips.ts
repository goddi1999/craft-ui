import * as THREE from 'three'

/*
 * Each clip is written as a pose at a time and sampled into keyframes, so that any frame can be
 * worked out on its own. The times and amounts are named here, not scattered in the tracks.
 */
const RATE = 30
const SIDES = ['R', 'L'] as const

const times = (duration: number) =>
  Array.from({ length: Math.round(duration * RATE) + 1 }, (_, frame) => frame / RATE)

/** 0 before `start`, 1 after `start + length`. */
const span = (time: number, start: number, length: number) =>
  THREE.MathUtils.clamp((time - start) / length, 0, 1)

const easeOut = (share: number) => 1 - (1 - share) ** 3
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

// --- flat: the cups swivel on their stems until they lie in one plane ----------------------------
const FLAT = {
  duration: 0.95,
  /** The left cup starts a moment after the right one. */
  lag: 0.07,
  /** It first turns a little the wrong way: the wind-up. */
  windUp: { length: 0.14, degrees: 7 },
  turn: { length: 0.62, degrees: -90, overshoot: 1.4 },
}

function flatAngle(time: number) {
  const back = easeOut(span(time, 0, FLAT.windUp.length)) * FLAT.windUp.degrees
  const share = span(time, FLAT.windUp.length, FLAT.turn.length)
  const forward = overshoot(share, FLAT.turn.overshoot) * (FLAT.turn.degrees - FLAT.windUp.degrees)
  return THREE.MathUtils.degToRad(back + (share > 0 ? forward : 0))
}

export function flatClip() {
  const up = new THREE.Vector3(0, 1, 0)
  const turn = new THREE.Quaternion()
  const tracks = SIDES.map((side, index) => {
    const frames = times(FLAT.duration)
    const values = frames.flatMap((time) =>
      turn.setFromAxisAngle(up, flatAngle(time - index * FLAT.lag)).toArray(),
    )
    return new THREE.QuaternionKeyframeTrack(`swivel${side}.quaternion`, frames, values)
  })
  return new THREE.AnimationClip('flat', FLAT.duration, tracks)
}

// --- apart: every part leaves along its own axis, one after the other ----------------------------
const APART = {
  duration: 1.2,
  move: 0.62,
  overshoot: 1.1,
  /** Part, axis, distance and the moment it sets off. The cup's parts go from the inside out. */
  whole: [
    ['band', 'y', 0.38, 0],
    ['pad', 'y', 0.14, 0.06],
  ],
  perSide: [
    ['housing', 'y', 0.38, 0],
    ['stem', 'y', 0.12, 0.05],
    ['swivel', 'x', 0.3, 0.08],
    ['arm', 'x', 0.38, 0.2],
    ['pivot', 'x', 0.27, 0.17],
    ['dot', 'x', 0.21, 0.26],
    ['plate', 'x', 0.14, 0.14],
    ['ring', 'x', 0.06, 0.12],
    ['baffle', 'x', -0.07, 0.16],
    ['grille', 'x', -0.19, 0.2],
    ['cushion', 'x', -0.36, 0.24],
  ],
} as const

export function apartClip(root: THREE.Object3D) {
  const moves = [
    ...APART.whole,
    ...SIDES.flatMap((side) =>
      APART.perSide.map(([name, ...rest]) => [`${name}${side}`, ...rest] as const),
    ),
  ]
  const tracks = moves.map(([name, axis, distance, start]) => {
    const rest = root.getObjectByName(name)!.position.clone()
    return vectors(`${name}.position`, APART.duration, (time) => {
      const share = span(time, start, APART.move)
      const place = rest.clone()
      place[axis] += distance * (share > 0 ? overshoot(share, APART.overshoot) : 0)
      return place
    })
  })
  return new THREE.AnimationClip('apart', APART.duration, tracks)
}

// --- playing: a bar of four beats that loops ---------------------------------------------------------
const PLAYING = {
  beat: 0.5,
  beats: 4,
  /** The first beat of the bar is the strong one. */
  accents: [1, 0.65, 0.8, 0.65],
  /** A hit is sudden and dies away: no ease into it. */
  attack: 0.12,
  decay: 7,
  dip: 0.045,
  sway: 0.05,
  /** The band follows the sway late, and the cushions the plates. */
  bandLag: 0.18,
  bandSway: 0.016,
  plate: 0.05,
  cushionLag: 0.06,
  cushion: 0.07,
}

/** How hard the beat is felt at `time`: straight up at the hit, then fading. */
function hit(time: number) {
  const bar = PLAYING.beat * PLAYING.beats
  const wrapped = ((time % bar) + bar) % bar
  const index = Math.min(PLAYING.beats - 1, Math.floor(wrapped / PLAYING.beat))
  const phase = wrapped / PLAYING.beat - index
  const shape =
    phase < PLAYING.attack
      ? phase / PLAYING.attack
      : Math.exp(-(phase - PLAYING.attack) * PLAYING.decay)
  return shape * PLAYING.accents[index]
}

export function playingClip() {
  const bar = PLAYING.beat * PLAYING.beats
  const wave = (time: number) => Math.sin((time / bar) * Math.PI * 2)
  const tracks: THREE.KeyframeTrack[] = [
    numbers('rig.position[y]', bar, (time) => -PLAYING.dip * hit(time)),
    numbers('rig.rotation[z]', bar, (time) => PLAYING.sway * wave(time)),
    ...['band', 'pad'].map((name) =>
      numbers(
        `${name}.rotation[z]`,
        bar,
        (time) => PLAYING.bandSway * wave(time - PLAYING.bandLag),
      ),
    ),
    ...SIDES.flatMap((side) => [
      vectors(`plate${side}.scale`, bar, (time) => {
        const push = PLAYING.plate * hit(time)
        return new THREE.Vector3(1 + push * 0.4, 1 + push, 1 + push)
      }),
      // squashed along the ear and wider across it, so that it keeps its volume
      vectors(`cushion${side}.scale`, bar, (time) => {
        const squash = PLAYING.cushion * hit(time - PLAYING.cushionLag)
        const wider = 1 / Math.sqrt(1 - squash)
        return new THREE.Vector3(1 - squash, wider, wider)
      }),
    ]),
  ]
  return new THREE.AnimationClip('playing', bar, tracks)
}
