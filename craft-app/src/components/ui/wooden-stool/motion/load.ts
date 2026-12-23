import * as THREE from 'three'

import type { Pose, Stool } from '../model/stool'

/*
 * A heavy weight lands on the stool.
 *
 *   time   | pose                                         | why
 *   0.00   | the weight is above the picture              | the start
 *   0.42   | it hits the seat at full speed               | falling: faster and faster, no brake
 *   0.51   | the stool is pressed down twice as far as it | squash: the legs spread and get shorter and
 *          | will rest; legs wide, seat flat              | thicker, one after the other around the seat
 *   0.64   | it has sprung back to half of that           | the wood pushes back
 *   1.3    | it stands, a little lower than before        | the weight stays; the stool carries it
 *
 * Everything after the hit is one spring. Each leg runs a few hundredths of a second behind the
 * one before, so the blow travels around the stool instead of pressing all legs on one frame.
 */

const RATE = 60
/** Seconds the weight falls, and from how many stool heights. */
const FALL = 0.42
const FROM = 2.7
export const LOAD_SECONDS = FALL + 0.95

/** How far the seat rests under the weight, as a share of the height; the spring that takes it there. */
const REST = 0.045
const SPRING = { decay: 6.5, beat: 24, kick: 1.5 } as const
/** How much later each leg takes the blow than the one before, in seconds. */
const LEG_LAG = 0.03
/** The weight rocks once as it lands: radians, and how fast that dies. */
const ROCK = { angle: 0.045, decay: 9, beat: 30 } as const

/** How far the seat is pressed down, `since` seconds after the hit. It arrives with speed. */
const sunk = (since: number, height: number) =>
  since <= 0
    ? 0
    : REST *
      height *
      (1 -
        Math.exp(-SPRING.decay * since) *
          (Math.cos(SPRING.beat * since) - SPRING.kick * Math.sin(SPRING.beat * since)))

export function loadClip(stool: Stool, weight: string) {
  const { parts, height } = stool
  const moved = parts.filter(({ kind }) => kind !== 'half')
  const times = Array.from({ length: Math.ceil(LOAD_SECONDS * RATE) + 1 }, (_, i) => i / RATE)
  const lines = new Map(
    moved.map(({ name }) => [
      name,
      { position: [], quaternion: [], scale: [] } as Record<keyof Pose, number[]>,
    ]),
  )
  const drop: number[] = []
  const rock: number[] = []
  const roll = new THREE.Quaternion()
  const forward = new THREE.Vector3(0, 0, 1)

  for (const time of times) {
    const since = time - FALL
    const body = stool.pressed(sunk(since, height))
    let legs = 0
    for (const { name, kind } of moved) {
      // every leg feels the blow a moment after the one before it
      const { poses } =
        kind === 'leg' ? stool.pressed(sunk(since - LEG_LAG * legs++, height)) : body
      const at = poses.get(name)!
      const line = lines.get(name)!
      line.position.push(...at.position.toArray())
      line.quaternion.push(...at.quaternion.toArray())
      line.scale.push(...at.scale.toArray())
    }
    // falling: the same more in every moment, and nothing to slow it before the seat
    const from = height * FROM
    drop.push(0, since < 0 ? from + (height - from) * (time / FALL) ** 2 : body.top, 0)
    const lean =
      since > 0 ? ROCK.angle * Math.exp(-ROCK.decay * since) * Math.sin(ROCK.beat * since) : 0
    rock.push(...roll.setFromAxisAngle(forward, lean).toArray())
  }

  return new THREE.AnimationClip('load', LOAD_SECONDS, [
    ...[...lines].flatMap(([name, line]) => [
      new THREE.VectorKeyframeTrack(`${name}.position`, times, line.position),
      new THREE.QuaternionKeyframeTrack(`${name}.quaternion`, times, line.quaternion),
      new THREE.VectorKeyframeTrack(`${name}.scale`, times, line.scale),
    ]),
    new THREE.VectorKeyframeTrack(`${weight}.position`, times, drop),
    new THREE.QuaternionKeyframeTrack(`${weight}.quaternion`, times, rock),
    // there is no weight while the stool is whole
    new THREE.BooleanKeyframeTrack(`${weight}.visible`, [0, 1 / RATE], [false, true]),
  ])
}
