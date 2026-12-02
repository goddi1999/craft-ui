import { FACE_ANGLE, FACES, FADE_ANGLE } from './drum-slider.constants'

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Rounds to the nearest step from `min`, then clamps. */
export function snap(value: number, min: number, max: number, step: number) {
  const snapped = Math.round((value - min) / step) * step + min
  const decimals = (String(step).split('.')[1] ?? '').length
  return clamp(Number(snapped.toFixed(decimals)), min, max)
}

/** Signed digit distance the short way round the drum, in -5..4. */
export function shortestTurn(from: number, to: number) {
  return ((to - from + FACES + FACES / 2) % FACES) - FACES / 2
}

/** Opacity of a face given the drum angle: full at the front, gone a little past one face away. */
export function faceOpacity(drumAngle: number, faceIndex: number) {
  const rel = ((((drumAngle + faceIndex * FACE_ANGLE) % 360) + 540) % 360) - 180
  return clamp(1 - Math.abs(rel) / FADE_ANGLE, 0, 1)
}
