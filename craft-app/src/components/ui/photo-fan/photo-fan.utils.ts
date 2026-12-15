import type { PointerEvent } from 'react'

import { CLOSED_SCALE, DEPTH_STEP, OPEN_DEPTH, PEEK } from './photo-fan.constants'

/** A finger fires enter and leave around every tap, so touch opens on the click instead. */
export const isMouse = (event: PointerEvent) => event.pointerType !== 'touch'

type FanPose = {
  index: number
  count: number
  width: number
  turn: number
  spread: number
}

const pose = (x: number, y: number, z: number, turn: number, scale: number) =>
  `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${turn}deg) scale(${scale.toFixed(4)})`

/** Flat, each photo a little smaller and higher than the one in front. */
export const closedPose = ({ index, width }: FanPose) =>
  pose(0, -index * PEEK * width, -index, 0, CLOSED_SCALE ** index)

/** Turned side-on and dealt out from left to right, front photo first. */
export const openPose = ({ index, count, width, turn, spread }: FanPose) =>
  pose(
    (index - (count - 1) / 2) * spread * width,
    0,
    -(OPEN_DEPTH + index * DEPTH_STEP) * width,
    -turn,
    1,
  )
