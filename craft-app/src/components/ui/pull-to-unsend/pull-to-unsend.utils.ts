import { BUBBLE_PAD } from './pull-to-unsend.constants'
import type { Flight, FlightPhase, ThreadMessage } from './pull-to-unsend.types'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const mix = (from: number, to: number, at: number) => from + (to - from) * at

/** Beyond a limit the message follows the finger less and less. */
export function resist(value: number, min: number, max: number) {
  if (value < min) return min + (value - min) * 0.2
  if (value > max) return max + (value - max) * 0.2
  return value
}

type Elements = { root: HTMLElement; bubble: HTMLElement; field: HTMLElement; input: HTMLElement }

/** Where a message starts and ends, both read before it moves. */
export function measureFlight(
  { root, bubble, field, input }: Elements,
  phase: FlightPhase,
  message: ThreadMessage,
): Flight {
  const origin = root.getBoundingClientRect()
  const from = bubble.getBoundingClientRect()
  const to = field.getBoundingClientRect()
  const line = input.getBoundingClientRect()
  const textWidth = from.width - BUBBLE_PAD * 2
  const inset = parseFloat(getComputedStyle(input).paddingLeft)

  return {
    phase,
    message,
    width: from.width,
    height: from.height,
    rest: {
      x: from.left - origin.left + from.width / 2,
      y: from.top - origin.top + from.height / 2,
    },
    inField: {
      x: line.left - origin.left + inset + textWidth / 2,
      y: to.top - origin.top + to.height / 2,
    },
    field: {
      left: to.left - origin.left,
      top: to.top - origin.top,
      width: to.width,
      height: to.height,
    },
  }
}
