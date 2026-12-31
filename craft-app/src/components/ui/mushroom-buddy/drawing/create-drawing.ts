import type { Contour } from './contours'
import { DRAWING_FPS, HURRY, STILL, type DrawingKind } from './drawing.constants'
import { between, edgeAt, planOf, turnAt, type Board, type Region } from './drawing.motion'

export type DrawingOptions = {
  /** Nothing may move: the finished drawing is shown for a moment instead. */
  still: boolean
  /** Called when it has played to its end, not when it is cut short. */
  onEnd?: () => void
}

type Setup = DrawingOptions & {
  kind?: DrawingKind
  /** Stops before the light and stays a drawing until `release`. */
  held?: boolean
  /** The board is there already, so that it starts with the lines. */
  isCovered?: boolean
  /**
   * The old look is out of sight: the moment to put on the new one. Returns its outlines, which
   * decide the order of the pen.
   */
  onCovered: () => readonly Contour[]
}

/** The way one draws a figure: large shapes first, the face last. */
function orderOf(contours: readonly Contour[]) {
  const areas = new Map<number, number>()
  for (const { part, area } of contours) areas.set(part, (areas.get(part) ?? 0) + area)
  return [...areas.keys()].sort((a, b) => (areas.get(b) ?? 0) - (areas.get(a) ?? 0))
}

/** The clock of one drawing. */
export function createDrawing({
  kind = 'character',
  still,
  held: startsHeld = false,
  isCovered = false,
  onCovered,
  onEnd,
}: Setup) {
  let order: readonly number[] = []
  let plan = planOf(kind, 0)
  let covered = false
  let held = startsHeld
  let rate = 1
  let seconds = isCovered ? plan.cover / DRAWING_FPS : 0

  const lengthNow = () => (still ? STILL.fade * 2 + STILL.hold : plan.end / DRAWING_FPS)
  const frameNow = () => (still ? plan.lightAt : seconds * DRAWING_FPS)
  const isResting = () => held && covered && frameNow() >= plan.lightAt
  const cover = () => {
    covered = true
    order = orderOf(onCovered())
    plan = planOf(kind, order.length)
  }

  return {
    kind,
    still,
    order: () => order,
    plan: () => plan,
    isCovered: () => covered,
    /** Until the light comes, what is drawn can still get another colour without anyone noticing. */
    isBeforeLight: () => !still && frameNow() < plan.lightAt,
    /** It is finished and stays a drawing. */
    isResting,
    /** Another one is waiting. */
    hurry: () => (rate = HURRY),
    hold: () => (held = true),
    /** Lets the light come. */
    release: () => (held = false),
    /** Straight to the finished drawing. */
    finishLines: () => {
      cover()
      seconds = plan.lightAt / DRAWING_FPS
    },
    /** Goes on, and tells whether there is more to come. */
    step: (delta: number) => {
      if (isResting()) return true
      seconds += delta * rate
      if (!covered && frameNow() >= plan.cover) cover()
      if (held && frameNow() >= plan.lightAt) {
        seconds = plan.lightAt / DRAWING_FPS
        onEnd?.()
        return true
      }
      if (seconds < lengthNow()) return true
      onEnd?.()
      return false
    },
    /** Degrees that it is turned away from where it will stand. */
    turn: () => (still ? 0 : turnAt(frameNow(), plan)),
    /** Everything else that depends on the time. The light crosses `region`, or the whole board. */
    at: (board: Board, region?: Region) => {
      const frame = frameNow()
      const length = lengthNow()
      return {
        frame,
        edge: edgeAt(frame, plan, board, region),
        /** How far the old look has gone dark, 0 to 1. */
        cover: between(frame, 0, plan.cover),
        hasLight: !still && frame > plan.lightAt,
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
