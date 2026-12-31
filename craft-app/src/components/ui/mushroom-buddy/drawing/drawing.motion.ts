import { clamp } from '@/lib/film'

import { BEAT, DRAWING_TURN } from './drawing.constants'

export const between = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from))
/** Arrives softly. */
export const easeOut = (share: number) => 1 - (1 - share) ** 3
/** From rest to rest: a pen, moved by a hand. */
export const glide = (share: number) =>
  share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2

export type DrawingPlan = { lightAt: number; end: number }

/** Every shape gets its own turn, so a body takes longer than a head alone. */
export function planOf(parts: number): DrawingPlan {
  const lightAt = BEAT.drawAt + (parts - 1) * BEAT.stagger + BEAT.outline + BEAT.look
  return { lightAt, end: lightAt + BEAT.light }
}

/** Share of the outline of the `turn`th shape that the pen has drawn. */
export const drawnAt = (frame: number, turn: number) => {
  const start = BEAT.drawAt + turn * BEAT.stagger
  return glide(between(frame, start, start + BEAT.outline))
}

/** Degrees left to turn. It stands still by the time the light comes. */
export const turnAt = (frame: number, { lightAt }: DrawingPlan) =>
  -DRAWING_TURN * (1 - easeOut(between(frame, 0, lightAt)))

/** The light rises to the right. */
export const SLOPE = -0.45

export type Board = { width: number; height: number }

/** Height at which the edge of the light crosses the middle of the board, from above to below it. */
export function edgeAt(frame: number, { lightAt, end }: DrawingPlan, { width, height }: Board) {
  const reach = (Math.abs(SLOPE) * width) / 2 + height * 0.08
  return -reach + (height + reach * 2) * between(frame, lightAt, end)
}

export const slantAt = (edge: number, x: number, { width }: Board) => edge + SLOPE * (x - width / 2)

type ShaderEdge = readonly [a: number, b: number, c: number]

/**
 * The same edge for a shader: a pixel is still a drawing where `x * a + y * b + c` is above 0.
 * `ratio` is pixels per unit of the board, and `left` and `bottom` where the picture starts.
 */
export const edgeForShader = (
  edge: number,
  { width, height }: Board,
  { ratio, left = 0, bottom = 0 }: { ratio: number; left?: number; bottom?: number },
): ShaderEdge => [-SLOPE, -1, ratio * (height - edge + (SLOPE * width) / 2) + SLOPE * left + bottom]
/** Nothing is a drawing. */
export const NO_EDGE: ShaderEdge = [0, 0, -1]
