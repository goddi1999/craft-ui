import * as THREE from 'three'

import { CLOUD_RISE_TIME, cloudFall, cloudFallTime, cloudRise } from './motion'

/** How a cloud moves between the sky and the hills. It can turn round at any moment. */
export function createCloudFlight() {
  let phase: 'still' | 'falling' | 'rising' = 'still'
  let clock = 0
  let from = 0
  let pose = { down: 0, height: 1 }

  return {
    get pose() {
      return pose
    },
    get moving() {
      return phase !== 'still'
    },
    /** Moves on by `delta` seconds, towards the ground or the sky. */
    step: (delta: number, grounded: boolean, distance: number) => {
      const wanted = grounded ? 1 : 0
      const heading = phase === 'falling' ? 1 : phase === 'rising' ? 0 : Math.round(pose.down)
      if (heading !== wanted) {
        phase = grounded ? 'falling' : 'rising'
        from = THREE.MathUtils.clamp(pose.down, 0, 1)
        clock = 0
      }
      if (phase === 'still') return
      clock += delta
      pose = phase === 'falling' ? cloudFall(clock, distance, from) : cloudRise(clock, from)
      const long = phase === 'falling' ? cloudFallTime(distance) + 0.4 : CLOUD_RISE_TIME
      if (clock >= long) phase = 'still'
    },
    /** There at once, without the way. */
    jump: (grounded: boolean) => {
      phase = 'still'
      pose = grounded ? cloudFall(60, 1) : { down: 0, height: 1 }
    },
  }
}
export type CloudFlight = ReturnType<typeof createCloudFlight>
