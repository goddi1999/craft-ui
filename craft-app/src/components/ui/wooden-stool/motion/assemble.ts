import * as THREE from 'three'

import type { Stool } from '../model/stool'

/*
 * Putting the stool together, as keyframes for an AnimationMixer: the legs slide in one after the
 * other and slow down as they arrive, then the seat falls on. It falls faster and faster and stops
 * dead, because wood on wood does not brake, and knocks back up once. Played backwards it is the
 * taking apart; the stool is whole at the end of the clip.
 */

export const ASSEMBLE_SECONDS = 1.1
const SAMPLES = 14
const LEG = { length: 0.42, apart: 0.07 } as const
const DROP = { from: 0.45, to: 0.83, knock: 0.012, up: 0.07, down: 0.08 } as const

const easeOutQuint = (t: number) => 1 - (1 - t) ** 5
const fall = (t: number) => t * t

type Stretch = { until: number; ease: (t: number) => number; to: number }

/** A value over time: it starts at 0 (apart) and reaches each `to` at `until`. */
const sample = (stretches: readonly Stretch[], startAt: number) => {
  const times = [0]
  const values = [0]
  let [at, from] = [startAt, 0]
  if (startAt > 0) {
    times.push(startAt)
    values.push(0)
  }
  for (const { until, ease, to } of stretches) {
    for (let i = 1; i <= SAMPLES; i++) {
      const t = i / SAMPLES
      times.push(at + (until - at) * t)
      values.push(from + (to - from) * ease(t))
    }
    ;[at, from] = [until, to]
  }
  if (at < ASSEMBLE_SECONDS) {
    times.push(ASSEMBLE_SECONDS)
    values.push(from)
  }
  return { times, values }
}

export function assembleClip({ parts, height }: Stool) {
  let legs = 0
  const tracks = parts
    .filter(({ home, apart }) => !home.position.equals(apart))
    .map(({ name, kind, home, apart }) => {
      const isSeat = kind === 'seat'
      const start = isSeat ? DROP.from : LEG.apart * legs++
      // 0 is apart and 1 is home; the knock goes a little past home, upwards
      const knock = 1 - (DROP.knock * height) / apart.distanceTo(home.position)
      const { times, values } = sample(
        isSeat
          ? [
              { until: DROP.to, ease: fall, to: 1 },
              { until: DROP.to + DROP.up, ease: (t) => 1 - (1 - t) ** 2, to: knock },
              { until: DROP.to + DROP.up + DROP.down, ease: fall, to: 1 },
            ]
          : [{ until: start + LEG.length, ease: easeOutQuint, to: 1 }],
        start,
      )
      const at = new THREE.Vector3()
      return new THREE.VectorKeyframeTrack(
        `${name}.position`,
        times,
        values.flatMap((share) => at.lerpVectors(apart, home.position, share).toArray()),
      )
    })
  return new THREE.AnimationClip('assemble', ASSEMBLE_SECONDS, tracks)
}
