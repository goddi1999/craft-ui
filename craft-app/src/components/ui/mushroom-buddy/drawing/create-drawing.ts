import type { Contour } from './contours'
import { BEAT, DRAWING_FPS, STILL } from './drawing.constants'
import { between, edgeAt, planOf, turnAt, type Board } from './drawing.motion'

export type DrawingOptions = {
  /** Nothing may move: the finished drawing is shown for a moment instead. */
  still: boolean
  /** Called when it has played to its end, not when it is cut short. */
  onEnd?: () => void
}

/** The clock of one drawing. `contours` are those of the buddy as it will stand at the end. */
export function createDrawing(contours: readonly Contour[], { still, onEnd }: DrawingOptions) {
  const areas = new Map<number, number>()
  for (const { part, area } of contours) areas.set(part, (areas.get(part) ?? 0) + area)
  // the way one draws a figure: large shapes first, the face last
  const order = [...areas.keys()].sort((a, b) => (areas.get(b) ?? 0) - (areas.get(a) ?? 0))
  const plan = planOf(order.length)
  const length = still ? STILL.fade * 2 + STILL.hold : plan.end / DRAWING_FPS
  let seconds = 0
  const frameNow = () => (still ? plan.lightAt : seconds * DRAWING_FPS)

  return {
    order,
    still,
    /** Goes on, and tells whether there is more to come. */
    step: (delta: number) => {
      seconds += delta
      if (seconds < length) return true
      onEnd?.()
      return false
    },
    /** Everything that depends on the time, for a board of this size. */
    at: (board: Board) => {
      const frame = frameNow()
      return {
        frame,
        edge: edgeAt(frame, plan, board),
        /** Until the board is fully there, the toy under it stays a toy. */
        isDrawn: frame >= BEAT.board,
        hasLight: !still && frame > plan.lightAt,
        turn: still ? 0 : turnAt(frame, plan),
        opacity: still
          ? Math.min(
              between(seconds, 0, STILL.fade),
              1 - between(seconds, length - STILL.fade, length),
            )
          : 1,
      }
    },
  }
}
export type Drawing = ReturnType<typeof createDrawing>
