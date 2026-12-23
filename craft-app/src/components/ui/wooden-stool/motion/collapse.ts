import * as THREE from 'three'

import type { Stool, StoolPart } from '../model/stool'

/*
 * The stool breaks and falls into its pieces.
 *
 *   time   | pose                                          | why
 *   0.00   | whole                                         | the start
 *   0–0.42 | it shudders, more and more                    | anticipation: something is about to give
 *   0.42   | the seat cracks in two and jumps              | the snap
 *   0.5–0.9| the halves tip apart and fall, the rails drop | everything falls by the same gravity, so the
 *          | first, the legs topple one after the other    | short falls land first: nothing on one frame
 *   0.7–1.2| each piece hits, hops twice, lies still       | weight: no brake before the floor, then a
 *          |                                               | bounce that dies quickly
 *
 * Where a piece ends up comes from the model (`broken`). This file only decides how it gets there.
 */

const RATE = 60
/** In the stool's units a second squared: a fall from the seat takes about a third of a second. */
const GRAVITY = 23
const SNAP = 0.42
export const COLLAPSE_SECONDS = SNAP + 1.15

/** The shudder before the snap: degrees at its start and its end, and how many times it rocks. */
const SHUDDER = { from: 0.3, to: 2.2, rocks: 3.5 } as const
/** The crack throws the halves up for this long before they fall. */
const POP = 0.08
/** Two hops after landing: how long, and how high compared to the first. */
const HOPS = [
  { seconds: 0.16, share: 1 },
  { seconds: 0.1, share: 0.3 },
] as const
/** A tilted piece is knocked flat this soon after it lands. */
const SLAP = 0.07

type Fall = {
  /** When it lets go. */
  start: number
  /** How long the way down takes; left out, gravity decides. */
  seconds?: number
  /** How high the crack throws it first. */
  pop?: number
  /** How high it hops after landing, and how far it turns back up (a share of its whole turn). */
  hop: number
  kick: number
  /** It tips around this axis of its own while it falls, by this many radians. */
  tip?: readonly [axis: THREE.Vector3, angle: number]
}

/** How high it is in its hops, `landed` seconds after it hit: 1 at the top of the first. */
function hopping(landed: number) {
  let since = landed
  for (const { seconds, share } of HOPS) {
    if (since < seconds) return share * 4 * (since / seconds) * (1 - since / seconds)
    since -= seconds
  }
  return 0
}

/** The way of one piece from its place to where it lies, as its place and turn at a time. */
function tumble({ home, broken }: StoolPart, fall: Fall) {
  const pop = fall.pop ?? 0
  const rise = pop ? POP : 0
  const top = home.position.y + pop
  const seconds =
    fall.seconds ?? Math.max(Math.sqrt((2 * Math.max(top - broken.position.y, 0)) / GRAVITY), 0.14)
  const position = new THREE.Vector3()
  const quaternion = new THREE.Quaternion()
  const tipped = new THREE.Quaternion()

  return (time: number) => {
    const since = time - fall.start
    if (since <= 0) return { position: home.position, quaternion: home.quaternion }
    const air = THREE.MathUtils.clamp((since - rise) / seconds, 0, 1)
    const landed = since - rise - seconds
    const hop = landed > 0 ? hopping(landed) : 0
    // it keeps sliding a little after it has landed
    const slid = 1 - (1 - Math.min(since / ((rise + seconds) * 1.3), 1)) ** 3

    position.lerpVectors(home.position, broken.position, slid)
    position.y =
      since < rise
        ? home.position.y + pop * (1 - (1 - since / rise) ** 2)
        : top + (broken.position.y - top) * air * air + hop * fall.hop
    quaternion.slerpQuaternions(home.quaternion, broken.quaternion, air * air - hop * fall.kick)
    if (fall.tip) {
      const [axis, angle] = fall.tip
      const flat = landed > 0 ? Math.max(0, 1 - landed / SLAP) : 1
      quaternion.multiply(tipped.setFromAxisAngle(axis, angle * (air * air * flat - hop * 0.2)))
    }
    return { position, quaternion }
  }
}

export function collapseClip({ parts, height }: Stool) {
  const [X, Z] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)]
  let [legs, rails] = [0, 0]
  const falls = parts.flatMap((part) => {
    switch (part.kind) {
      case 'half': {
        // the outer edge goes down first, like a board that snapped in the middle
        const out = Math.sign(part.broken.position.z)
        const fall = {
          start: SNAP,
          pop: height * 0.05,
          hop: height * 0.045,
          kick: 0.02,
          tip: [X, out * 0.34] as const,
        }
        return [{ part, at: tumble(part, fall) }]
      }
      case 'leg':
        // nothing holds them any more: they topple one after the other, and clatter
        return [
          {
            part,
            at: tumble(part, {
              start: SNAP + 0.02 + 0.05 * legs++,
              seconds: 0.4,
              hop: 0,
              kick: 0.07,
            }),
          },
        ]
      case 'rail': {
        const fall = {
          start: SNAP + 0.05 + 0.03 * rails,
          hop: height * 0.04,
          kick: 0,
          tip: [Z, rails++ % 2 ? 0.3 : -0.22] as const,
        }
        return [{ part, at: tumble(part, fall) }]
      }
      case 'knob':
        return [{ part, at: tumble(part, { start: SNAP + 0.04, hop: height * 0.05, kick: 0 }) }]
      default:
        return []
    }
  })

  const times = Array.from({ length: Math.ceil(COLLAPSE_SECONDS * RATE) + 1 }, (_, i) => i / RATE)
  const lines = falls.map(() => ({ position: [] as number[], quaternion: [] as number[] }))
  const shudder: number[] = []
  const lean = new THREE.Quaternion()
  const turn = new THREE.Euler()

  for (const time of times) {
    falls.forEach(({ at }, i) => {
      const { position, quaternion } = at(time)
      lines[i].position.push(...position.toArray())
      lines[i].quaternion.push(...quaternion.toArray())
    })
    // the whole stool rocks on its feet, wider every time, and is still at the snap
    const share = Math.min(time / SNAP, 1)
    const wide =
      share < 1 ? THREE.MathUtils.degToRad(SHUDDER.from + (SHUDDER.to - SHUDDER.from) * share) : 0
    const swing = Math.sin(share * Math.PI * 2 * SHUDDER.rocks)
    shudder.push(...lean.setFromEuler(turn.set(wide * swing * 0.35, 0, wide * swing)).toArray())
  }

  return new THREE.AnimationClip('collapse', COLLAPSE_SECONDS, [
    new THREE.QuaternionKeyframeTrack('.quaternion', times, shudder),
    ...falls.flatMap(({ part }, i) => [
      new THREE.VectorKeyframeTrack(`${part.name}.position`, times, lines[i].position),
      new THREE.QuaternionKeyframeTrack(`${part.name}.quaternion`, times, lines[i].quaternion),
    ]),
  ])
}
