import { cubicBezier } from 'motion/react'

import {
  DEFAULTS,
  EASES,
  FADE_MS,
  GATHER_MS,
  LET_GO_MS,
  MOTIONS,
  SOFT,
  TOP_DISTANCE,
  TOP_LEAD,
} from './wave-transition.constants'
import type {
  WaveFront,
  WaveMoment,
  WaveOptions,
  WaveOrigin,
  WaveSettings,
} from './wave-transition.types'

/** The motion's settings, or those of the origin, with what was given on its own over them. */
export function toSettings(from: WaveOrigin, options: Omit<WaveOptions, 'change' | 'trigger'>) {
  const base = options.motion ? MOTIONS[options.motion] : DEFAULTS[from]
  const pick = <Key extends keyof WaveSettings>(key: Key): WaveSettings[Key] =>
    (options[key] as WaveSettings[Key] | undefined) ?? base[key]
  return {
    ease: pick('ease'),
    duration: Math.max(1, pick('duration')),
    pull: pick('pull'),
    bend: pick('bend'),
    bounce: pick('bounce'),
    blur: pick('blur'),
    colour: pick('colour'),
    dust: Math.round(pick('dust')),
  }
}

/** Where the wave starts and how far it has to grow to leave the screen. */
export function toFront(trigger: Element, from: WaveOrigin): WaveFront {
  const { innerWidth: width, innerHeight: height } = window
  const box = trigger.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = from === 'top' ? -width * TOP_DISTANCE : box.top + box.height / 2
  const corner = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
  const start = from === 'top' ? -y - TOP_LEAD * Math.min(width, height) : 0
  return { x, y, start, end: corner + SOFT }
}

const toShare = (time: number, duration: number) => Math.min(1, Math.max(0, time / duration))

/**
 * What is left of the pull, `time` ms after the wave has left: 1, then down to 0. With bounce it
 * swings to the other side and back, weaker each time, and ends at 0 without a jump.
 */
function toRelease(time: number, bounce: number) {
  const share = toShare(time, LET_GO_MS * (1 + bounce * 2))
  const swings = 1 + bounce * 3
  return (1 - share) ** (bounce > 0 ? 2 : 3) * Math.cos(share * Math.PI * (swings - 1))
}

/** A clock for the wave. Time is in ms and 0 when the front leaves: before that the page is drawn in. */
export function toTimeline(front: WaveFront, settings: WaveSettings) {
  const { duration, pull, bend, bounce, blur } = settings
  const ease = cubicBezier(...(typeof settings.ease === 'string' ? EASES[settings.ease] : settings.ease))
  const gather = pull > 0 ? GATHER_MS : 0

  return {
    start: -gather,
    crossed: duration,
    end: duration + FADE_MS,
    at(time: number): WaveMoment {
      if (time < 0) {
        const drawn = Math.sin((toShare(time + gather, gather) * Math.PI) / 2)
        return { radius: front.start, travel: 0, glow: 0, blur: 0, bend: 0, pull: pull * drawn }
      }
      const travel = ease(toShare(time, duration))
      const radius = Math.max(0, front.start + (front.end - front.start) * travel)
      return {
        radius,
        travel: Math.min(1, Math.max(0, travel)),
        glow: (1 - toShare(time - duration, FADE_MS)) ** 2,
        // both weak while the ring is small, so that the page is not changed before it leaves
        blur: blur * toShare(radius - front.start, 80),
        bend: bend * toShare(radius - front.start, 240) * (1 - toShare(time, duration) ** 4),
        pull: pull * toRelease(time, bounce),
      }
    },
  }
}
