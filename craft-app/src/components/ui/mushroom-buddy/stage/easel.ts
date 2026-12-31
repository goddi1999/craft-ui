import type * as THREE from 'three'

import {
  createDrawing,
  edgeForShader,
  NO_EDGE,
  paintDrawing,
  type Contour,
  type Drawing,
  type DrawingFrame,
  type DrawingOptions,
  type Region,
} from '../drawing'
import type { Change, Character } from './change'
import { SURFACE_NAMES, type BuddyMaterials, type StageUniforms } from './materials'

type Picture = { left: number; top: number; width: number; height: number }

type EaselOptions = {
  board: HTMLCanvasElement
  renderer: THREE.WebGLRenderer
  uniforms: StageUniforms
  materials: BuddyMaterials
  /** Size of the board in px, kept up to date by the stage. */
  size: { width: number; height: number }
  /** The outlines in every picture, with the buddy turned by some degrees. */
  trace: (
    turn: number,
    isWanted?: (shape: THREE.Mesh) => boolean,
  ) => (Picture & { contours: readonly Contour[] })[]
  /** Renders the buddy, turned by some degrees. */
  render: (turn: number) => void
  /** Puts a look on, all at once; out of sight, under the board, with the mood as well. */
  dress: (look: Character, isHidden: boolean) => void
  onChange: () => void
}

/** Something to draw, and the look that comes out of it. */
type Job = Change & DrawingOptions & { look: Character }

/** What the light has to cross: every outline, in px. */
function regionOf(views: DrawingFrame['views']): Region | undefined {
  const boxes = views.flatMap(({ left, top, height, contours }) =>
    contours.map(({ box }) => ({
      left: left + box.left * height,
      right: left + box.right * height,
      top: top + box.top * height,
      bottom: top + box.bottom * height,
    })),
  )
  if (boxes.length === 0) return undefined
  return {
    left: Math.min(...boxes.map((box) => box.left)),
    right: Math.max(...boxes.map((box) => box.right)),
    top: Math.min(...boxes.map((box) => box.top)),
    bottom: Math.max(...boxes.map((box) => box.bottom)),
  }
}

/**
 * Draws the buddy, or the parts of it that change, one drawing after the other. A drawing is never
 * torn off: what comes in between is taken on by it, or waits until it is done. See DRAWING.md.
 */
export function createEasel({
  board,
  renderer,
  uniforms,
  materials,
  size,
  trace,
  render,
  dress,
  onChange,
}: EaselOptions) {
  const context = board.getContext('2d')
  let drawing: Drawing | null = null
  let current: Job | null = null
  let waiting: Job | null = null
  /** The buddy stays a drawing: the `soft-blueprint` look. */
  let isSoft = false
  /** The finished drawing, for those who see it stand still. */
  let sketch: HTMLCanvasElement | null = null

  const traceJob = (turn: number, { kind, surfaces }: Job) =>
    kind === 'character'
      ? trace(turn)
      : trace(turn, ({ material }) => surfaces.some((name) => materials[name] === material))

  const start = (job: Job, isCovered = false) => {
    current = job
    sketch = null
    drawing = createDrawing({
      ...job,
      isCovered,
      held: isSoft && job.kind === 'character',
      onCovered: () => {
        dress(job.look, job.kind === 'character')
        return traceJob(0, job).flatMap((view) => view.contours)
      },
    })
    onChange()
  }

  const wipe = () => {
    drawing = null
    current = null
    sketch = null
    context?.setTransform(1, 0, 0, 1, 0, 0)
    context?.clearRect(0, 0, board.width, board.height)
  }

  /** Whether the drawing on the board can still take this on without anyone noticing. */
  const takesOn = (job: Job) => {
    if (!drawing || !current || waiting || !drawing.isBeforeLight()) return false
    if (current.kind === 'character') return job.kind === 'part' || !drawing.isCovered()
    return job.kind === 'part' && job.surfaces.every((name) => current?.surfaces.includes(name))
  }

  const request = (job: Job) => {
    if (!drawing || !current) start(job)
    else if (drawing.isResting()) {
      if (!job.still) start(job, true)
    } else if (takesOn(job)) {
      current.look = job.look
      if (drawing.isCovered()) dress(job.look, false)
      onChange()
    } else {
      const isCharacter = job.kind === 'character' || waiting?.kind === 'character'
      waiting = {
        ...job,
        kind: isCharacter ? 'character' : 'part',
        surfaces: isCharacter
          ? SURFACE_NAMES
          : SURFACE_NAMES.filter(
              (name) => job.surfaces.includes(name) || waiting?.surfaces.includes(name),
            ),
      }
      drawing.hurry()
    }
  }

  /** Renders the toy and paints the lines over it, on `onto`. */
  const paintOn = (onto: CanvasRenderingContext2D, drawing: Drawing, job: Job) => {
    const ratio = renderer.getPixelRatio()
    const turn = drawing.turn()
    const views = traceJob(turn, job)
    const hasBoard = job.kind === 'character'
    const { frame, edge, cover, hasLight } = drawing.at(
      size,
      hasBoard ? undefined : regionOf(views),
    )

    const isDrawn = !hasBoard || cover === 1
    materials.setDraft(job.surfaces, hasBoard ? 1 : cover)
    uniforms.uEdge.value.set(...(isDrawn ? edgeForShader(edge, size, { ratio }) : NO_EDGE))
    render(turn)
    uniforms.uEdge.value.set(...NO_EDGE)

    onto.setTransform(ratio, 0, 0, ratio, 0, 0)
    onto.clearRect(0, 0, size.width, size.height)
    paintDrawing(onto, {
      board: { ...size, corner: 0 },
      views,
      order: drawing.order(),
      frame,
      plan: drawing.plan(),
      hasBoard,
      edge,
      hasLight,
      paintShapes: () => onto.drawImage(renderer.domElement, 0, 0, size.width, size.height),
    })
  }

  return {
    /** Something is on the board, even if it stands still. */
    isBusy: () => drawing !== null,
    /** It needs a picture for every frame. */
    isMoving: () => drawing !== null && !drawing.isResting(),
    /** The buddy holds still for the pen, and wakes up as the light comes. */
    needsStill: () => drawing !== null && drawing.isBeforeLight() && !drawing.isResting(),
    request,
    /**
     * Takes on a look without drawing it. Returns whether a new character is on its way, who will put
     * it on as soon as the old one is covered.
     */
    amend: (look: Character) => {
      if (waiting) waiting.look = look
      if (current) current.look = look
      return current?.kind === 'character' && drawing !== null && !drawing.isCovered()
    },
    isSoft: () => isSoft,
    setSoft: (on: boolean, look: Character, isInstant: boolean) => {
      if (isSoft === on) return
      isSoft = on
      const job: Job = { kind: 'character', surfaces: SURFACE_NAMES, look, still: false }
      if (isInstant) {
        wipe()
        waiting = null
        if (on) start(job)
        drawing?.finishLines()
      } else if (!on) drawing?.release()
      else if (current?.kind === 'character' && drawing?.isBeforeLight()) drawing.hold()
      else request(job)
      onChange()
    },
    /** Goes on by `delta` seconds, and to the next drawing when this one is done. */
    step: (delta: number) => {
      if (!drawing || drawing.step(delta)) return
      wipe()
      const next = waiting
      waiting = null
      if (next) start(next)
    },
    /** Ends every drawing at once, with the last look put on. A soft blueprint stays one. */
    finish: () => {
      const last = waiting ?? current
      waiting = null
      if (!drawing || !last) return
      dress(last.look, false)
      if (isSoft && current?.kind === 'character') drawing.finishLines()
      else wipe()
    },
    /** Paints the picture of this moment. */
    paint: () => {
      if (!context || !drawing || !current) return
      if (!drawing.still) {
        paintOn(context, drawing, current)
        return
      }
      if (!sketch && drawing.isCovered()) {
        sketch = document.createElement('canvas')
        sketch.width = board.width
        sketch.height = board.height
        const sketching = sketch.getContext('2d')
        if (sketching) paintOn(sketching, drawing, current)
      }
      render(0)
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, board.width, board.height)
      if (!sketch) return
      context.globalAlpha = drawing.at(size).opacity
      context.drawImage(sketch, 0, 0)
      context.globalAlpha = 1
    },
    resize: (width: number, height: number) => {
      board.width = width
      board.height = height
      sketch = null
      // the first size comes after the first look
      if (drawing?.isResting()) drawing.finishLines()
    },
  }
}
