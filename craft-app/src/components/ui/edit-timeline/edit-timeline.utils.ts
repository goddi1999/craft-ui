import {
  FLASH,
  FLIGHT_START,
  FLIGHT_TIME,
  FLY_START,
  FLY_TIME,
  GHOST_LEAD,
  SHRINK_START,
  SHRINK_TIME,
  STAGGER,
  TILT_END,
  TILT_START,
} from './edit-timeline.constants'

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

/** 0 before `start`, 1 after `start + length`, straight in between. */
export const during = (time: number, start: number, length: number) =>
  clamp01((time - start) / length)

export const easeOut = (t: number) => 1 - (1 - t) ** 4
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/** Always the same "random" number between 0 and 1 for the same seed. */
export const noise = (seed: number) => {
  const wave = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return wave - Math.floor(wave)
}

/** What one clip does at `time`; every value runs from 0 to 1. */
export function clipMoment(time: number, start: number, index: number) {
  const leaves = SHRINK_START + index * STAGGER
  // a clip the playhead has not reached lights up at the latest when it has to leave
  const from = Math.min(start, leaves)
  const lit = time >= from
  return {
    /** The empty clip is there. While the board leans back, all the coming ones show up. */
    ghost: Math.max(
      during(time, start - GHOST_LEAD, 0.1),
      during(time, TILT_START + 0.1 + index * 0.015, 0.2),
    ),
    lit,
    /** 1 is almost white, 0 the clip's own colour. */
    flash: lit ? (1 - during(time, from, FLASH)) ** 1.6 : 0,
    picture: during(time, from, 0.1),
    /** The right end moves up to the picture. */
    shrink: easeInOut(during(time, leaves, SHRINK_TIME)),
    /** The picture leaves for its place in space. */
    fly: easeInOut(during(time, FLY_START + index * STAGGER, FLY_TIME)),
  }
}

/** Quick to start, long to slow down: the last picture arrives without a jolt. */
export const flightCurve = (t: number) => 1 - (1 - t ** 1.5) ** 2.6

/** What the board and the camera do at `time`; every value runs from 0 to 1. */
export function boardMoment(time: number) {
  return {
    tilt: easeInOut(during(time, TILT_START, TILT_END - TILT_START)),
    /** Tracks, sound and ruler go; only the pictures stay. */
    gone: during(time, FLY_START, 0.45),
    flight: flightCurve(during(time, FLIGHT_START, FLIGHT_TIME)),
    /** Goes on after the flight, so that the end never freezes. */
    creep: Math.max(0, time - FLIGHT_START),
  }
}

/** How many tracks the view has climbed: it rides up with each clip from the `from`th on. */
export const climbed = (time: number, starts: readonly number[], from: number) =>
  starts
    .slice(Math.max(0, from))
    .reduce((sum, start) => sum + easeInOut(during(time, start - 0.1, 0.3)), 0)

/** `00:01:12`, minutes, seconds and frames at 25 per second. */
export const timecode = (time: number) => {
  const frames = Math.round(time * 25)
  const two = (value: number) => String(value).padStart(2, '0')
  return `00:${two(Math.floor(frames / 25))}:${two(frames % 25)}`
}
