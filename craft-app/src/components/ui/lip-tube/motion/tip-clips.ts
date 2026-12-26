import * as THREE from 'three'

import {
  easeIn,
  easeInOut,
  easeOut,
  numbers,
  overshoot,
  ring,
  smooth,
  span,
  vectors,
} from '@/components/ui/model-stage/stage'

import { OPENING, TIP } from '../model/applicator-tip'
import { BEAD_REST, beadScale } from '../model/nozzle'
import { DROP, STRAND, STRAND_SHAPES } from '../model/strand'
import { shapeTracks } from './shape-tracks'

const { lerp } = THREE.MathUtils

// --- dispense: gloss rises through the tip, swells out of the opening and sinks back; it loops ----
const DISPENSE = {
  duration: 4,
  /**
   * The gloss in the channel sinks a little before it is pressed up, and again when the pressure
   * is let go: that is seen through the tip before anything happens outside.
   */
  channel: { start: 0.1, length: 0.55, sink: 0.03, sunk: 0.05, refill: 0.9 },
  /** Thick gloss pushes out slowly, and is long before it is round. */
  swell: { start: 0.6, length: 0.95, size: 0.92, overshoot: 0.7, stretch: 0.26 },
  settle: { swings: 1.7, decay: 3, amount: 0.07 },
  /** The pressure is let go: air goes in and takes the gloss with it, faster than it came. */
  sink: { start: 2.65, length: 0.6 },
}

export function dispenseClip() {
  const { duration, channel, swell, settle, sink } = DISPENSE
  const gone = (time: number) => easeInOut(span(time, sink.start, sink.length))
  return new THREE.AnimationClip('dispense', duration, [
    numbers('gel.scale[y]', duration, (time) => {
      const before = Math.sin(span(time, channel.start, channel.length) * Math.PI) * channel.sink
      const after = Math.sin(easeOut(span(time, sink.start, channel.refill)) * Math.PI)
      return 1 - before - after * channel.sunk
    }),
    vectors('bead.scale', duration, (time) => {
      const growing = span(time, swell.start, swell.length)
      const out = overshoot(growing, swell.overshoot) * (1 - gone(time))
      const tall =
        Math.sin(growing * Math.PI) * swell.stretch +
        ring(time - swell.start - swell.length, settle.swings, settle.decay) *
          settle.amount *
          (1 - gone(time))
      return beadScale(lerp(BEAD_REST, swell.size, out), tall)
    }),
  ])
}

// --- drip: the tip turns over, a drop pulls a thread, breaks off, falls and spreads; it loops ------
const DRIP = {
  duration: 6.4,
  turn: { start: 0, length: 1.05, degrees: 152, y: 0.86, x: 0.13 },
  /** It arrives with a little swing, like something held in a hand. */
  arrive: { swings: 1.6, decay: 4.2, amount: 0.07 },
  /** Gravity pulls ever harder on a drop that grows, so it sinks slowly and then runs away. */
  hang: { start: 1.15, length: 1.75 },
  /** Units per second squared. Slower than life: a real fall this short is over in three frames. */
  gravity: 11,
  /** The thread snaps back into the opening. */
  recoil: 0.3,
  /** Longer the faster it falls, and once down it spreads: slower and slower, without a bounce. */
  fall: { stretch: 0.09 },
  spread: { length: 0.75, flat: 0.2 },
  /** The spot dries up while the tip turns back. */
  dry: { start: 4.7, length: 0.7 },
  back: { start: 4.55, length: 1.1 },
  seat: { swings: 2.4, decay: 8, amount: 0.012 },
}

/** The head at a time: where it is and how far it is turned over, in radians. */
function headAt(time: number) {
  const { turn, arrive, back, seat } = DRIP
  const over =
    smooth(span(time, turn.start, turn.length)) - smooth(span(time, back.start, back.length))
  // up before it turns, and still up while it turns back: the stub must clear the ground
  const up =
    easeOut(span(time, turn.start, turn.length * 0.8)) -
    easeInOut(span(time, back.start + back.length * 0.25, back.length * 0.75))
  const swing = ring(time - turn.start - turn.length, arrive.swings, arrive.decay) * arrive.amount
  const landed = ring(time - back.start - back.length, seat.swings, seat.decay) * seat.amount
  return {
    x: turn.x * over,
    y: lerp(TIP.pivot, turn.y, up) + Math.abs(landed),
    angle: THREE.MathUtils.degToRad(turn.degrees) * over + swing,
  }
}

/** Where the opening is while the head is at that pose. */
function openingAt(time: number) {
  const { x, y, angle } = headAt(time)
  return new THREE.Vector3(x - OPENING * Math.sin(angle), y + OPENING * Math.cos(angle), 0)
}

export function dripClip() {
  const { duration, hang, gravity, recoil, fall, spread, dry } = DRIP
  const breaks = hang.start + hang.length
  const from = openingAt(breaks)
  from.y -= DROP.length - DROP.radius
  const lands = breaks + Math.sqrt((2 * (from.y - DROP.radius)) / gravity)
  const gone = dry.start + dry.length

  const strandAt = (time: number) => {
    if (time < breaks) return STRAND.longest * smooth(span(time, hang.start, hang.length)) ** 0.9
    const left = STRAND_SHAPES.length - 1 - STRAND.broken
    return STRAND.broken + left * easeOut(span(time, breaks, recoil))
  }
  /** The drop's width and height, as shares of the ball it is when it breaks off. */
  const dropAt = (time: number) => {
    if (time < lands) {
      const tall = 1 + fall.stretch * gravity * (time - breaks)
      return { wide: 1 / Math.sqrt(tall), tall }
    }
    const tall = lerp(1, spread.flat, easeOut(span(time, lands, spread.length)))
    const left = 1 - easeIn(span(time, dry.start, dry.length))
    return { wide: Math.max(0.001, left / Math.sqrt(tall)), tall: Math.max(0.001, tall * left) }
  }
  const shown = (name: string, start: number, end: number) =>
    new THREE.BooleanKeyframeTrack(`${name}.visible`, [0, start, end], [false, true, false])

  return new THREE.AnimationClip('drip', duration, [
    vectors('head.position', duration, (time) => {
      const { x, y } = headAt(time)
      return new THREE.Vector3(x, y, 0)
    }),
    numbers('head.rotation[z]', duration, (time) => headAt(time).angle),
    shown('strand', hang.start, breaks + recoil),
    vectors('strand.position', duration, openingAt),
    ...shapeTracks('strand', STRAND_SHAPES, duration, strandAt),
    shown('drop', breaks, gone),
    vectors('drop.position', duration, (time) => {
      const fallen = (gravity / 2) * Math.max(0, time - breaks) ** 2
      const { tall } = dropAt(time)
      return new THREE.Vector3(from.x, Math.max(from.y - fallen, DROP.radius * tall), 0)
    }),
    vectors('drop.scale', duration, (time) => {
      const { wide, tall } = dropAt(Math.max(time, breaks))
      return new THREE.Vector3(wide, tall, wide)
    }),
  ])
}
