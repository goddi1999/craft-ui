import { clamp } from '@/lib/film'

import { BEATS, type Beat, type DrawingKind } from './drawing.constants'

export const between = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from))
/** Arrives softly. */
export const easeOut = (share: number) => 1 - (1 - share) ** 3
/** From rest to rest: a pen, moved by a hand. */
export const glide = (share: number) =>
  share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2

export type DrawingPlan = Beat & { lightAt: number; end: number }

/** Every shape gets its own turn, so a body takes longer than a head alone. */
export function planOf(kind: DrawingKind, parts: number): DrawingPlan {
  const beat = BEATS[kind]
  const lightAt = beat.drawAt + Math.max(parts - 1, 0) * beat.stagger + beat.outline + beat.look
  return { ...beat, lightAt, end: lightAt + beat.light }
}

/** Share of the outline of the `turn`th shape that the pen has drawn. */
export const drawnAt = (frame: number, turn: number, { drawAt, stagger, outline }: DrawingPlan) => {
  const start = drawAt + turn * stagger
  return glide(between(frame, start, start + outline))
}

/** Degrees left to turn, from the moment it is covered. It stands still by the time the light comes. */
export const turnAt = (frame: number, { cover, lightAt, turn }: DrawingPlan) =>
  frame < cover ? 0 : -turn * (1 - easeOut(between(frame, cover, lightAt)))

/** The light rises to the right. */
export const SLOPE = -0.45

export type Board = { width: number; height: number }

/** The part of the board that the light has to cross, in px. */
export type Region = { left: number; top: number; right: number; bottom: number }

/** Height at which the edge of the light crosses the middle of the board, from above to below `region`. */
export function edgeAt(
  frame: number,
  { lightAt, end }: DrawingPlan,
  { width, height }: Board,
  region: Region = { left: 0, top: 0, right: width, bottom: height },
) {
  const room = (region.bottom - region.top) * 0.08
  const from = region.top + SLOPE * (width / 2 - region.left) - room
  const to = region.bottom + SLOPE * (width / 2 - region.right) + room
  return from + (to - from) * between(frame, lightAt, end)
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
