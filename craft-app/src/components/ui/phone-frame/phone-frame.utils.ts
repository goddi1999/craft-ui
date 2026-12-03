/** [hue, saturation %, lightness %] */
export type Hsl = readonly [number, number, number]

const clamp = (value: number) => Math.min(97, Math.max(4, value))
const hsl = ([h, s, l]: Hsl, shift: number) => `hsl(${h} ${s}% ${clamp(l + shift)}%)`

// lightness steps along the frame and down the buttons, in percentage points: a bright edge, a
// darker band, a soft highlight, then falling off, the way light runs round a polished rail
const FRAME_STEPS = [3, 0, -4, -1, 2, -2, -5]
const FRAME_STOPS = [0, 15, 30, 50, 70, 85, 100]
const BUTTON_STEPS = [2, -2, -4, -2, 2]
const BUTTON_STOPS = [0, 30, 50, 70, 100]

/** The brushed-metal frame and button gradients for one finish. */
export function metalFrom(color: Hsl) {
  const stops = (steps: number[], at: number[]) =>
    steps.map((step, index) => `${hsl(color, step)} ${at[index]}%`).join(', ')
  return {
    gradient: `linear-gradient(145deg, ${stops(FRAME_STEPS, FRAME_STOPS)})`,
    button: `linear-gradient(180deg, ${stops(BUTTON_STEPS, BUTTON_STOPS)})`,
  }
}

/** Warm metals (gold, orange, desert) take the warm rail lighting. */
export function isWarmMetal([h, s, l]: Hsl) {
  return h >= 15 && h <= 50 && s >= 25 && l >= 45
}
