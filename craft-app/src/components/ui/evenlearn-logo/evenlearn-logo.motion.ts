import type { CSSProperties } from 'react'

import { TIMES } from './evenlearn-logo.constants'

type Play = 'draw' | 'fade-in' | 'fade-out' | 'point-in' | 'slide'

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)'
/** Quick from the start, so the pen is always ahead of the points it sets. */
const EASE_PEN = 'cubic-bezier(0.4, 0.5, 0.3, 1)'

const EASES: Record<Play, string> = {
  draw: EASE_PEN,
  'fade-in': EASE_OUT,
  'fade-out': EASE_OUT,
  'point-in': EASE_OUT,
  slide: EASE_IN_OUT,
}

/** Props that play one step of the entrance. A still logo gets none. */
export type PlayProps = (
  play: Play,
  delay: number,
  duration: number,
) => { 'data-play'?: Play; style?: CSSProperties }

export const still: PlayProps = () => ({})

export const playing: PlayProps = (play, delay, duration) => ({
  'data-play': play,
  style: {
    '--delay': `${Math.round(delay)}ms`,
    '--duration': `${duration}ms`,
    '--ease': EASES[play],
  } as CSSProperties,
})

/** When each part of the drawing starts, in milliseconds. */
export function planOf(hasLines: boolean, markOutlines: number) {
  const penAt = hasLines ? TIMES.penAfterLines : 0
  const markDoneAt = penAt + (markOutlines - 1) * TIMES.markStagger + TIMES.draw
  const slideAt = markDoneAt + TIMES.fill
  return { penAt, slideAt, lettersAt: slideAt + TIMES.lettersIntoSlide }
}
