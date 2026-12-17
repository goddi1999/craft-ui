import { FLEX, KEY_STEP, MAX_BEND } from './jelly-compare.constants'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const toShare = (value: number) => clamp(value, 0, 1)

/** The line as a curve that passes exactly through the knob, while its ends trail behind. */
export const toCurve = (knob: number, ends: number, width: number, height: number) => {
  const bend = clamp((knob - ends) * width * FLEX, -MAX_BEND, MAX_BEND)
  const x = knob * width
  return `${x - bend} 0 Q ${x + bend} ${height / 2} ${x - bend} ${height}`
}

/** Where a key moves the line to, or undefined for any other key. */
export const toKeyTarget = (key: string, from: number) =>
  ({
    ArrowLeft: toShare(from - KEY_STEP),
    ArrowDown: toShare(from - KEY_STEP),
    ArrowRight: toShare(from + KEY_STEP),
    ArrowUp: toShare(from + KEY_STEP),
    Home: 0,
    End: 1,
  })[key]
