import * as THREE from 'three'

import {
  easeInOut,
  easeOut,
  numbers,
  overshoot,
  ring,
  smooth,
  span,
  vectors,
} from '@/components/ui/model-stage/stage'

import { STANDING, TUBE } from '../model/lip-tube'
import { BEAD_REST, beadScale } from '../model/nozzle'
import { PUSH_SHAPES } from '../model/tube-body'
import { shapeTracks } from './shape-tracks'

/*
 * Each clip is written as a pose at a time and sampled into keyframes, so that any frame can be
 * worked out on its own. The times and amounts are named here, not scattered in the tracks.
 *
 * The tube is soft and light, the cap is hard. So the tube winds up before it moves, arrives
 * with a wobble and gives under a squeeze, and the cap only rocks when the tube lets go of it.
 */

/** Where the tube's middle is and how it is turned while it stands in its cap. */
const REST = { y: STANDING - TUBE.middle, flip: Math.PI }

// --- open: the tube twists out of its cap, rises and turns nozzle up -----------------------------
const OPEN = {
  duration: 2,
  /** It first sinks into the cap and turns a little the wrong way. */
  windUp: { length: 0.14, sink: 0.012, degrees: -14 },
  /** One full turn carries it up the thread. */
  unscrew: { start: 0.14, length: 0.46, degrees: 360, rise: 0.11 },
  /** It is still turning when it leaves: the lift starts before the thread ends. */
  lift: { start: 0.5, length: 0.62, y: 1.62 },
  /**
   * It turns over only once it is clear of the cap, to a lean with the nozzle up. It is more than
   * half a turn, so it takes its time: the nozzle draws one wide arc while the tube still rises.
   */
  flip: { start: 0.64, length: 0.86, to: -0.42 },
  /** Arrived, it swings a little past its lean and back. */
  settle: { swings: 2.1, decay: 5.5, amount: 0.075 },
  /** The cap rocks once when the thread lets go of it. */
  cap: { at: 0.6, swings: 3.4, decay: 7, amount: 0.05 },
  /** A slow rise and fall while it hangs in the air, so that it never stands dead still. */
  hover: { period: 2.6, amount: 0.012 },
}

type TubePose = { x?: number; y: number; flip: number; twist: number }

/** The tube at `time` seconds into opening. Without `alive` it has no wind-up and no wobble. */
function openPose(time: number, alive = true): TubePose {
  const wound = alive ? easeOut(span(time, 0, OPEN.windUp.length)) : 0
  const turned = easeInOut(span(time, OPEN.unscrew.start, OPEN.unscrew.length))
  const lifted = easeOut(span(time, OPEN.lift.start, OPEN.lift.length))
  const flipped = smooth(span(time, OPEN.flip.start, OPEN.flip.length))
  const arrived = time - OPEN.flip.start - OPEN.flip.length
  const swing = alive ? ring(arrived, OPEN.settle.swings, OPEN.settle.decay) : 0
  const screwed = THREE.MathUtils.lerp(-OPEN.windUp.sink * wound, OPEN.unscrew.rise, turned)
  return {
    y: REST.y + screwed + (OPEN.lift.y - REST.y - OPEN.unscrew.rise) * lifted,
    flip: THREE.MathUtils.lerp(REST.flip, OPEN.flip.to, flipped) + swing * OPEN.settle.amount,
    twist: THREE.MathUtils.degToRad(
      THREE.MathUtils.lerp(OPEN.windUp.degrees * wound, OPEN.unscrew.degrees, turned),
    ),
  }
}

const capRock = (since: number) => ring(since, OPEN.cap.swings, OPEN.cap.decay) * OPEN.cap.amount

const tubeTracks = (duration: number, pose: (time: number) => TubePose) => [
  vectors('tube.position', duration, (time) => {
    const { x = 0, y } = pose(time)
    return new THREE.Vector3(x, y, 0)
  }),
  numbers('tube.rotation[z]', duration, (time) => pose(time).flip),
  numbers('twist.rotation[y]', duration, (time) => pose(time).twist),
]

export function openClip() {
  return new THREE.AnimationClip('open', OPEN.duration, [
    ...tubeTracks(OPEN.duration, openPose),
    numbers('cap.rotation[z]', OPEN.duration, (time) => capRock(time - OPEN.cap.at)),
  ])
}

// --- tilt: out of the cap, and down again next to it with the nozzle at the ground ------------------
const TILT = {
  duration: 2.6,
  /** It comes down this far to the side, leaning, with the tip just over the ground. */
  aside: { start: 0.7, length: 0.95, x: -0.46 },
  lean: { start: 0.62, length: 1, radians: 0.56 },
  down: { start: 0.72, length: 1.15, y: 0.93 },
  /** Set down softly, the soft tube gives once more and stands still. */
  settle: { swings: 1.9, decay: 5, amount: 0.035 },
  /** The gloss sinks to the opening and shows there. */
  bead: { start: 1.75, length: 0.6, size: 0.72 },
  /** The picture follows a little, so that tube and cap stay in the middle together. */
  pan: 0.16,
}

function tiltPose(time: number): TubePose {
  const { aside, lean, down, settle } = TILT
  const { y, twist } = openPose(time)
  const lowered = easeInOut(span(time, down.start, down.length))
  const swing = ring(time - down.start - down.length * 0.9, settle.swings, settle.decay)
  return {
    x: aside.x * easeInOut(span(time, aside.start, aside.length)),
    y: THREE.MathUtils.lerp(y, down.y, lowered),
    flip:
      REST.flip -
      lean.radians * smooth(span(time, lean.start, lean.length)) +
      swing * settle.amount,
    twist,
  }
}

export function tiltClip() {
  const { duration, aside, bead, pan } = TILT
  return new THREE.AnimationClip('tilt', duration, [
    ...tubeTracks(duration, tiltPose),
    numbers('cap.rotation[z]', duration, (time) => capRock(time - OPEN.cap.at)),
    numbers(
      'rig.position[x]',
      duration,
      (time) => pan * smooth(span(time, aside.start, aside.length)),
    ),
    vectors('bead.scale', duration, (time) =>
      beadScale(
        THREE.MathUtils.lerp(BEAD_REST, bead.size, easeOut(span(time, bead.start, bead.length))),
      ),
    ),
  ])
}

// --- squeeze: out of the cap, one bead of gloss, and back in; it loops -----------------------------
const SQUEEZE = {
  duration: 5.5,
  /** The body swells for a moment before it is pressed: the wind-up. */
  press: { start: 1.95, windUp: 0.12, swell: -0.1, length: 0.24 },
  /** Let go, the film springs back past its shape and settles. */
  release: { start: 3.15, length: 0.36, spring: 1.5 },
  /** The tube gives way under the press: it leans back and dips. */
  give: { lean: 0.05, dip: 0.02, lag: 0.04 },
  bead: {
    /** The gloss arrives after the press, and is drawn back in after the release. */
    lag: 0.07,
    grow: 0.44,
    overshoot: 1.5,
    /** While it grows it is long, then it wobbles: taller is always thinner. */
    stretch: 0.2,
    wobble: { swings: 3.1, decay: 4.6, amount: 0.085 },
    retract: { lag: 0.08, length: 0.34 },
  },
  /** The way back is the way out, backwards and without the wind-up. */
  back: { start: 3.6, length: 1.35 },
  /** It lands in the cap with a short bounce. */
  seat: { swings: 2.6, decay: 9, amount: 0.014 },
}

/** How far the body is pressed in: 0 its own shape, 1 fully pressed, below 0 swollen. */
function pressAt(time: number) {
  const { press, release } = SQUEEZE
  const swollen = easeOut(span(time, press.start, press.windUp)) * press.swell
  const pressed = easeOut(span(time, press.start + press.windUp, press.length))
  const held = THREE.MathUtils.lerp(swollen, 1, pressed)
  return held * (1 - overshoot(span(time, release.start, release.length), release.spring))
}

/** The bead as its size and how much taller than wide it is. */
function beadAt(time: number) {
  const { press, release, bead } = SQUEEZE
  const growing = span(time, press.start + press.windUp + bead.lag, bead.grow)
  const grown = time - (press.start + press.windUp + bead.lag + bead.grow)
  const retracted = easeInOut(span(time, release.start + bead.retract.lag, bead.retract.length))
  const size =
    THREE.MathUtils.lerp(BEAD_REST, 1, overshoot(growing, bead.overshoot)) * (1 - retracted) +
    BEAD_REST * retracted
  const tall =
    Math.sin(growing * Math.PI) * bead.stretch +
    ring(grown, bead.wobble.swings, bead.wobble.decay) * bead.wobble.amount * (1 - retracted)
  return { size, tall }
}

/** A clip that presses the lifted tube: when the way back begins and how hard it is pressed. */
type Pressing = { duration: number; back: number; pressAt: (time: number) => number }

/** The tube on its way out, held in the air while it is pressed, and on its way back. */
function pressedPose(time: number, { back, pressAt }: Pressing): TubePose {
  const { give, seat } = SQUEEZE
  const returning = span(time, back, SQUEEZE.back.length)
  const arrival = OPEN.flip.start + OPEN.flip.length
  // the way out until the way back begins, then the same way backwards
  const way = returning > 0 ? openPose((1 - returning) * arrival, false) : openPose(time)
  /** 1 while it hangs in the air, 0 in the cap. */
  const out = smooth(span(time, OPEN.flip.start, OPEN.flip.length)) * (1 - returning)
  const given = pressAt(time - give.lag)
  const landed = time - back - SQUEEZE.back.length
  return {
    y:
      way.y +
      Math.sin((time / OPEN.hover.period) * Math.PI * 2) * OPEN.hover.amount * out -
      given * give.dip -
      ring(landed, seat.swings, seat.decay) * seat.amount,
    flip: way.flip - given * give.lean,
    twist: way.twist,
  }
}

/** What every pressing clip shares: the tube there and back, and the cap it leaves and meets. */
const pressedTracks = (pressing: Pressing) => [
  ...tubeTracks(pressing.duration, (time) => pressedPose(time, pressing)),
  numbers(
    'cap.rotation[z]',
    pressing.duration,
    (time) => capRock(time - OPEN.cap.at) - capRock(time - pressing.back - SQUEEZE.back.length),
  ),
]

export function squeezeClip() {
  const { duration, back } = SQUEEZE
  return new THREE.AnimationClip('squeeze', duration, [
    ...pressedTracks({ duration, back: back.start, pressAt }),
    ...['body', 'bodyLines'].map((name) =>
      numbers(`${name}.morphTargetInfluences[squeeze]`, duration, pressAt),
    ),
    vectors('bead.scale', duration, (time) => {
      const { size, tall } = beadAt(time)
      return beadScale(size, tall)
    }),
  ])
}

// --- push: pressed flat from the crimp upwards, as one gets the last of it out; it loops -----------
const PUSH = {
  duration: 6.6,
  /** The press starts at the crimp and slides up the tube, one long even move. */
  slide: { start: 1.95, length: 1.75 },
  /** The gloss has the whole tube to go through, so the bead grows late and all the way along. */
  bead: { start: 2.35, length: 1.45, size: 1.12, stretch: 0.12 },
  settle: { swings: 2.4, decay: 4, amount: 0.07 },
  /** Let go, the film opens again from where it was pressed last. */
  release: { start: 4.2, length: 0.6 },
  back: 4.75,
}

export function pushClip() {
  const { duration, slide, bead, settle, release, back } = PUSH
  const slid = (time: number) =>
    smooth(span(time, slide.start, slide.length)) -
    easeInOut(span(time, release.start, release.length))
  return new THREE.AnimationClip('push', duration, [
    ...pressedTracks({ duration, back, pressAt: slid }),
    ...shapeTracks(
      'body',
      [null, ...PUSH_SHAPES],
      duration,
      (time) => slid(time) * PUSH_SHAPES.length,
    ),
    vectors('bead.scale', duration, (time) => {
      const growing = span(time, bead.start, bead.length)
      const left = 1 - easeInOut(span(time, release.start + 0.05, release.length * 0.8))
      const wobble = ring(time - bead.start - bead.length, settle.swings, settle.decay)
      return beadScale(
        THREE.MathUtils.lerp(BEAD_REST, bead.size, easeInOut(growing) * left),
        Math.sin(growing * Math.PI) * bead.stretch + wobble * settle.amount * left,
      )
    }),
  ])
}

// --- apart: the tube rises and every part leaves along it, one after the other --------------------
const APART = {
  duration: 1.3,
  move: 0.62,
  overshoot: 1.1,
  /** The tube rises this far, so that what hangs under it clears the cap. */
  rise: 0.98,
  /** Part, distance along the tube towards the nozzle, and the moment it sets off. */
  parts: [
    ['seal', -0.16, 0.1],
    ['neck', 0.08, 0.14],
    ['thread', 0.21, 0.19],
    ['tip', 0.37, 0.24],
    ['gel', 0.5, 0.3],
    ['bead', 0.5, 0.3],
  ],
} as const

export function apartClip(root: THREE.Object3D) {
  const gone = (time: number, start: number) => {
    const share = span(time, start, APART.move)
    return share > 0 ? overshoot(share, APART.overshoot) : 0
  }
  const tracks = APART.parts.map(([name, distance, start]) => {
    const rest = root.getObjectByName(name)!.position.clone()
    return vectors(`${name}.position`, APART.duration, (time) => {
      const place = rest.clone()
      place.y += distance * gone(time, start)
      return place
    })
  })
  return new THREE.AnimationClip('apart', APART.duration, [
    vectors(
      'tube.position',
      APART.duration,
      (time) => new THREE.Vector3(0, REST.y + APART.rise * gone(time, 0), 0),
    ),
    ...tracks,
  ])
}
