import * as THREE from 'three'

import {
  easeIn,
  easeInOut,
  easeOut,
  numbers,
  smooth,
  span,
  turns,
  vectors,
} from '@/components/ui/model-stage/stage'

import { GLINT } from '../model/gloss-smear'
import { BEAD_REST, beadScale } from '../model/nozzle'
import { SMEAR, SMEAR_SHAPES, strokeAt } from '../model/smear'
import { shapeTracks } from './shape-tracks'

const { lerp } = THREE.MathUtils

// --- swipe: the tip comes down, gathers the gloss, and draws it out again; it loops ----------------
const SWIPE = {
  duration: 6.2,
  /** It starts and ends as the finished smear, so the loop has no seam. */
  arrive: { start: 0.35, length: 0.6 },
  gather: { start: 0.95, length: 0.95 },
  /** Gathered, the gloss goes up into the tip, and is pressed out again as a fresh dollop. */
  lift: { start: 1.9, length: 0.45, size: 0.3, height: 0.1 },
  press: { start: 2.45, length: 0.6 },
  /** The stroke. The tip rests in the dollop for a moment, then sets off. */
  draw: { start: 3.2, length: 1.25 },
  leave: { start: 4.45, length: 0.6 },
  /** Fresh gloss stands higher and sinks to its own level, long after the tip is gone. */
  level: { length: 1.3, fresh: 1.32 },
  away: new THREE.Vector3(0.55, 2.3, 0),
  /** The tip rides on the gloss, this far behind the end of the stroke. */
  ride: 0.022,
  behind: 0.06,
  /** The tube bends back against the drag, by this much at full speed. */
  drag: 0.11,
}

/** How much of the stroke is there. */
function drawnAt(time: number) {
  const { gather, draw } = SWIPE
  const gathered = easeInOut(span(time, gather.start, gather.length))
  const drawn = smooth(span(time, draw.start, draw.length))
  return lerp(1, SMEAR.start, gathered - drawn)
}

function applicatorAt(time: number) {
  const { arrive, lift, press, leave, away, ride, behind } = SWIPE
  const coming = 1 - easeOut(span(time, arrive.start, arrive.length))
  const going = easeIn(span(time, leave.start, leave.length))
  const lifted =
    easeInOut(span(time, lift.start, lift.length)) -
    easeInOut(span(time, press.start - 0.1, press.length))
  const place = strokeAt(Math.max(0, drawnAt(time) - behind))
  place.y = ride + lifted * lift.height
  return place.addScaledVector(away, coming + going)
}

export function swipeClip(root: THREE.Object3D) {
  const { duration, arrive, lift, press, draw, leave, level, drag } = SWIPE
  const pose = root.getObjectByName('applicator')!.quaternion.clone()
  const axis = new THREE.Vector3(0, 0, 1)
  /** The gloss left on the ground: nearly all of it goes up into the tip, and out again. */
  const amountAt = (time: number) =>
    1 -
    (1 - lift.size) *
      (easeInOut(span(time, lift.start, lift.length)) -
        easeOut(span(time, press.start, press.length)))

  return new THREE.AnimationClip('swipe', duration, [
    new THREE.BooleanKeyframeTrack(
      'applicator.visible',
      [0, arrive.start, leave.start + leave.length],
      [false, true, false],
    ),
    vectors('applicator.position', duration, applicatorAt),
    turns('applicator.quaternion', duration, (time) => {
      const step = 0.03
      // looked at a little late, so the tube still leans when the tip has already stopped
      const late = time - 0.05
      const speed = (drawnAt(late + step) - drawnAt(late - step)) / (step * 2)
      return new THREE.Quaternion().setFromAxisAngle(axis, speed * drag).multiply(pose)
    }),
    vectors('bead.scale', duration, (time) => beadScale(lerp(1, BEAD_REST, amountAt(time)))),
    ...shapeTracks(
      'smear',
      SMEAR_SHAPES,
      duration,
      (time) => ((drawnAt(time) - SMEAR.start) / (1 - SMEAR.start)) * (SMEAR_SHAPES.length - 1),
    ),
    vectors('smear.scale', duration, (time) => {
      const amount = amountAt(time)
      const fresh =
        1 +
        (level.fresh - 1) *
          easeOut(span(time, press.start, press.length)) *
          (1 - easeOut(span(time, draw.start + draw.length * 0.7, level.length)))
      return new THREE.Vector3(amount, amount * fresh, amount)
    }),
  ])
}

// --- shine: the lamp over the gloss passes along it, goes out and comes back; it loops --------------
const SHINE = {
  duration: 3.6,
  pass: { start: 0.25, length: 1.9 },
  height: 0.42,
  brightness: 2.6,
  /** Out at the far end, it returns unseen and comes on again where it was. */
  out: 0.35,
  back: { start: 2.75, length: 0.7 },
}

export function shineClip() {
  const { duration, pass, height, brightness, out, back } = SHINE
  const share = (time: number) => smooth(span(time, pass.start, pass.length))
  const ends = pass.start + pass.length
  return new THREE.AnimationClip('shine', duration, [
    vectors('glint.position', duration, (time) => {
      if (time >= back.start) return GLINT.rest.clone()
      const along = strokeAt(lerp(0, 1.12, share(time))).setY(height)
      // off its resting place and onto the line of the stroke within the first quarter
      return GLINT.rest.clone().lerp(along, Math.min(1, share(time) * 4))
    }),
    numbers('glint.intensity', duration, (time) => {
      if (time >= back.start) {
        return GLINT.brightness * easeOut(span(time, back.start, back.length))
      }
      const lit = lerp(GLINT.brightness, brightness, Math.sin(share(time) * Math.PI))
      return lit * (1 - span(time, ends - out, out))
    }),
  ])
}
