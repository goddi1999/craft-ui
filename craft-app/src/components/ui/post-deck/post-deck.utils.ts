import {
  CARD_H,
  STACK_HAZE,
  STACK_HAZE_MAX,
  STACK_LEAN,
  STACK_SCALE,
  STACK_STEP,
  STACK_STEP_DECAY,
  STACK_VISIBLE,
} from './post-deck.constants'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Where a card sits when it is `depth` places from the front: + is older (above), − is newer (below). */
export function stackPose(depth: number) {
  const away = Math.abs(depth)
  const scale = STACK_SCALE ** away
  // the strip each card shows shrinks a step at a time, so the pile tapers
  const strip = (STACK_STEP * (1 - STACK_STEP_DECAY ** away)) / (1 - STACK_STEP_DECAY)
  const shift = (strip + (1 - scale) / 2) * CARD_H
  const y = depth > 0 ? -shift : shift
  // the card leaving the front leans forward as it drops away, then flattens into the pile
  const lean = depth < 0 ? Math.sin(Math.PI * Math.min(away, 1)) * STACK_LEAN : 0
  return {
    transform: `translateY(${y}cqw) perspective(120cqw) rotateX(${-lean}deg) scale(${scale})`,
    opacity: clamp(STACK_VISIBLE + 1 - away, 0, 1),
    haze: Math.min(away * STACK_HAZE, STACK_HAZE_MAX),
    zIndex: 1000 - Math.round(away * 10),
  }
}

const SHORT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const LONG = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const ROW = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' })

const parse = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`)

export const formatShort = (iso: string) => SHORT.format(parse(iso))
export const formatLong = (iso: string) => LONG.format(parse(iso))
export const formatRow = (iso: string) => ROW.format(parse(iso))
/** 'Jan 24' for the top of the timeline. */
export const formatMonth = (iso: string) => MONTH.format(parse(iso))

/** 0 at the oldest post, 1 at the newest, for each post. */
export function timelineStops(dates: string[]) {
  const times = dates.map((date) => parse(date).getTime())
  const min = Math.min(...times)
  const max = Math.max(...times)
  const span = max - min || 1
  return times.map((time) => (time - min) / span)
}
