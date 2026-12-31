import type { Transition } from 'motion/react'

/** The first entrance is seen once, so it may take its time. */
export const INTRO_SPRING: Transition = { type: 'spring', visualDuration: 0.75, bounce: 0.12 }
export const SHOW_SPRING: Transition = { type: 'spring', visualDuration: 0.42, bounce: 0.12 }
export const HIDE_SPRING: Transition = { type: 'spring', visualDuration: 0.32, bounce: 0 }

/** How far the handle travels between shown and hidden, in px. A drag moves it 1:1. */
export const HANDLE_TRAVEL = 64

/** The drop starts this far below its place, on top of its own height. */
const DROP_DEPTH = 40
/** Until here the bar is one drop that rises; from `SPLIT_START` on it comes apart. */
const RISE_END = 0.5
const SPLIT_START = 0.34
const DROP_STRETCH = 0.22

export type BarGeometry = {
  size: number
  pillLeft: number
  pillWidth: number
  buttonLeft: number
}

export type BarPose = {
  y: number
  stretch: number
  pill: { x: number; width: number }
  button: { x: number }
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const segment = (value: number, from: number, to: number) => clamp((value - from) / (to - from))
const easeOut = (value: number) => 1 - (1 - value) ** 3
const easeInOut = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2)

/**
 * Where every part stands at `progress`: 0 is hidden, 1 is at rest. One number drives all of it,
 * so the bar can turn round at any moment and leaves on the path it came.
 */
export function getBarPose(progress: number, geometry: BarGeometry): BarPose {
  const { size, pillLeft, pillWidth, buttonLeft } = geometry
  const rising = segment(progress, 0, RISE_END)
  // past 1 the spring overshoots, and the bar opens a little too wide
  const split = progress > 1 ? progress : easeInOut(segment(progress, SPLIT_START, 1))
  const centre = (pillLeft + buttonLeft + size) / 2
  const apart = 1 - split

  return {
    y: (1 - easeOut(rising)) * (size + DROP_DEPTH),
    stretch: 1 + Math.sin(rising * Math.PI) * DROP_STRETCH,
    pill: {
      x: (centre - (pillLeft + pillWidth / 2)) * apart,
      width: size + (pillWidth - size) * split,
    },
    button: { x: (centre - (buttonLeft + size / 2)) * apart },
  }
}

/** 0 to 1. `distance` is how far the item stands from the middle: the pill reaches those last. */
export function getItemPresence(progress: number, distance: number) {
  return segment(progress, 0.6 + distance * 0.26, 0.76 + distance * 0.24)
}
