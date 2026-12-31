import { clamp } from '@/lib/film'

import type { Contour } from './contours'
import { BOARD, DRAWING_INKS, LIGHT_BARS, POINT } from './drawing.constants'
import { between, drawnAt, easeOut, slantAt, type Board, type DrawingPlan } from './drawing.motion'

/** One picture of the buddy on the board, and the outlines seen in it. */
export type DrawingView = {
  left: number
  top: number
  width: number
  height: number
  contours: readonly Contour[]
}

export type DrawingFrame = {
  board: Board & {
    /** Rounded corners, in px. */
    corner: number
  }
  views: readonly DrawingView[]
  /** Shapes in the order in which they are drawn. */
  order: readonly number[]
  frame: number
  plan: DrawingPlan
  /** Turned off, only the lines are painted, over the toy that they belong to. */
  hasBoard: boolean
  /** Where the light stands; see `edgeAt`. */
  edge: number
  hasLight: boolean
  /** Paints the shaded shapes over the board; only what lies inside an outline is kept. */
  paintShapes: () => void
}

const turnOf = (order: readonly number[], part: number) => {
  const turn = order.indexOf(part)
  return turn < 0 ? order.length : turn
}

/** Adds an outline to the path, up to a `share` of its length. */
function outline(
  context: CanvasRenderingContext2D,
  { left, top, height }: DrawingView,
  { points }: Contour,
  share: number,
) {
  points.forEach(({ x, y, at }, i) => {
    if (at > share) return
    if (i === 0) context.moveTo(left + x * height, top + y * height)
    else context.lineTo(left + x * height, top + y * height)
  })
  if (share === 1) context.closePath()
}

function follow(context: CanvasRenderingContext2D, view: DrawingView, contour: Contour, share = 1) {
  context.beginPath()
  outline(context, view, contour, share)
}

/** Between two helper lines, in heights of the picture. */
const LEAST_GAP = 0.06

/** Keeps the lines that are far enough from those before them. */
const spaced = (lines: readonly number[], taken: readonly number[]) =>
  lines.reduce<number[]>(
    (kept, line) =>
      [...taken, ...kept].every((other) => Math.abs(other - line) > LEAST_GAP)
        ? [...kept, line]
        : kept,
    [],
  )

/** The box around everything, the edges of the large shapes, and the middle of the small ones. */
function guidesOf(contours: readonly Contour[], order: readonly number[]) {
  const boxes = contours.map(({ box }) => box)
  const box = {
    x: [Math.min(...boxes.map((b) => b.left)), Math.max(...boxes.map((b) => b.right))],
    y: [Math.min(...boxes.map((b) => b.top)), Math.max(...boxes.map((b) => b.bottom))],
  }
  const large = contours.filter(({ part }) => turnOf(order, part) < 3)
  const small = contours.filter(({ part }) => turnOf(order, part) >= 3)
  return {
    box,
    inside: {
      x: spaced(
        [
          ...small.map((c) => (c.box.left + c.box.right) / 2),
          ...large.flatMap((c) => [c.box.left, c.box.right]),
        ],
        box.x,
      ),
      y: spaced(
        [
          ...large.flatMap((c) => [c.box.bottom, c.box.top]),
          ...small.map((c) => (c.box.top + c.box.bottom) / 2),
        ],
        box.y,
      ),
    },
  }
}

/**
 * Paints one frame of the drawing. In front of the light everything is a drawing on a dark board;
 * behind it nothing is painted, and the finished toy underneath shows.
 */
export function paintDrawing(
  context: CanvasRenderingContext2D,
  { board, views, order, frame, plan, hasBoard, edge, hasLight, paintShapes }: DrawingFrame,
) {
  const { width, height, corner } = board
  const unit = Math.min(width, height) / BOARD
  const line = clamp(unit * 1.4, 0.6, 1.1)
  const hasPoints = Math.min(width / Math.sqrt(views.length), height) >= POINT.leastPicture

  context.save()
  context.beginPath()
  context.roundRect(0, 0, width, height, Math.min(corner, width / 2, height / 2))
  context.clip()
  context.save()
  context.beginPath()
  context.moveTo(0, slantAt(edge, 0, board))
  context.lineTo(width, slantAt(edge, width, board))
  context.lineTo(width, height * 3)
  context.lineTo(0, height * 3)
  context.clip()

  if (hasBoard) {
    context.globalAlpha = between(frame, 0, plan.cover)
    context.fillStyle = DRAWING_INKS.ground
    context.fillRect(0, 0, width, height)
  }

  // helper lines
  const drawn = easeOut(between(frame, plan.guidesAt, plan.guidesAt + plan.guides))
  const laterAt = plan.guidesAt + plan.guidesLater
  const later = easeOut(between(frame, laterAt, laterAt + plan.guides))
  context.strokeStyle = DRAWING_INKS.line
  context.lineWidth = line * 0.8
  if (hasBoard) {
    context.globalAlpha = 0.32 * later
    context.beginPath()
    for (const step of [-1.5, -0.5, 0.5, 1.5]) {
      const middle = height / 2 + step * 125 * (height / BOARD)
      context.moveTo(0, slantAt(middle, 0, board))
      context.lineTo(width, slantAt(middle, width, board))
    }
    context.stroke()
  }
  for (const view of views) {
    if (view.contours.length === 0) continue
    const { box, inside } = guidesOf(view.contours, order)
    const rule = (lines: typeof box, share: number, alpha: number) => {
      context.globalAlpha = alpha
      context.beginPath()
      for (const y of lines.y) {
        context.moveTo(view.left, view.top + y * view.height)
        context.lineTo(view.left + view.width * share, view.top + y * view.height)
      }
      for (const x of lines.x) {
        context.moveTo(view.left + x * view.height, view.top)
        context.lineTo(view.left + x * view.height, view.top + view.height * share)
      }
      context.stroke()
    }
    if (hasBoard) rule(inside, later, 0.36)
    rule(box, drawn, 0.75)
  }

  // the shapes: a first shade as soon as an outline is nearly closed, then the outline itself
  context.lineJoin = 'round'
  for (const view of views) {
    for (const contour of view.contours) {
      // on the toy itself the shapes are shaded already
      if (!hasBoard) break
      const shade = between(drawnAt(frame, turnOf(order, contour.part), plan), 0.7, 1)
      if (shade === 0) continue
      context.save()
      follow(context, view, contour)
      context.clip()
      context.globalAlpha = shade
      paintShapes()
      context.restore()
    }
    context.fillStyle = DRAWING_INKS.ground
    for (const contour of view.contours) {
      const share = drawnAt(frame, turnOf(order, contour.part), plan)
      if (share === 0) continue
      follow(context, view, contour, share)
      context.globalAlpha = 1
      if (!hasBoard) {
        // a dark rim, or a white line would be lost on a light page
        context.strokeStyle = DRAWING_INKS.ground
        context.lineWidth = line * 3.4
        context.stroke()
      }
      context.strokeStyle = DRAWING_INKS.shape
      context.lineWidth = line
      context.stroke()
      if (!hasPoints) continue
      for (const { x, y, at } of contour.anchors) {
        const shown = share === 1 ? 1 : easeOut(between(share, at, at + 0.12))
        if (shown === 0) continue
        const side = clamp(POINT.side * unit, 4, POINT.side) * (0.6 + 0.4 * shown)
        const corner = [
          view.left + x * view.height - side / 2,
          view.top + y * view.height - side / 2,
        ] as const
        context.globalAlpha = shown
        context.fillRect(...corner, side, side)
        context.strokeRect(...corner, side, side)
      }
    }
  }
  context.restore()

  if (hasLight) {
    if (!hasBoard) {
      // the light falls on what is new, not on the page around it
      context.beginPath()
      for (const view of views)
        for (const contour of view.contours) outline(context, view, contour, 1)
      context.clip()
    }
    context.strokeStyle = DRAWING_INKS.light
    for (const bar of LIGHT_BARS) {
      context.globalAlpha = bar.opacity
      context.lineWidth = bar.width * unit
      context.beginPath()
      context.moveTo(-width, slantAt(edge, -width, board))
      context.lineTo(width * 2, slantAt(edge, width * 2, board))
      context.stroke()
    }
  }
  context.restore()
}
