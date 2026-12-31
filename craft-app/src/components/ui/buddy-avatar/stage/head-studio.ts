import * as THREE from 'three'

import type {
  BuddyColor,
  BuddyExpression,
  BuddyEyeColor,
  BuddySkin,
} from '@/components/ui/mushroom-buddy'
import {
  createDrawing,
  createHead,
  createLighting,
  createMaterials,
  createPartTracer,
  createRig,
  createUniforms,
  edgeForShader,
  mixPalette,
  NO_EDGE,
  paintDrawing,
  paletteOf,
  type BuddyPalette,
  type Contour,
  type Drawing,
  type DrawingOptions,
} from '@/components/ui/mushroom-buddy/stage'

import { AVATAR_TURNS } from '../buddy-avatar.constants'
import type { AvatarAngle, AvatarLook, AvatarMotion, GazePoint } from '../buddy-avatar.types'
import { gazeAt, trackPointer } from './gaze'

export type HeadLook = {
  expression: BuddyExpression
  color: BuddyColor
  skin: BuddySkin
  eyeColor: BuddyEyeColor
  motion: AvatarMotion
  look: AvatarLook
  /** Left out, it is seen from the front. */
  angle?: AvatarAngle
  /** Where `follow` looks instead of at the mouse. */
  lookAt?: GazePoint
  /** Takes a new look at once, without easing over to it. */
  instant: boolean
}

type Portrait = {
  canvas: HTMLCanvasElement
  look: HeadLook
  rig: ReturnType<typeof createRig>
  /** The colours on show, on their way to those of the look. */
  palette: BuddyPalette
  goal: BuddyPalette
  visible: boolean
  /** Needs drawing, although it may stand still. */
  stale: boolean
  /** Still on its way to a new look. One that stands still costs nothing once it has arrived. */
  restless: boolean
  /** Seconds since its last movement. */
  waited: number
  /** While the head is drawn, line by line. */
  drawing: Drawing | null
  /** The finished drawing, for those who see it stand still. */
  sketch: HTMLCanvasElement | null
}

const FIELD_OF_VIEW = 14
/** The square that is seen, in units; the hat is 3.3 wide. */
const FRAME = { middle: 0.4, size: 3.7 } as const
/** The head turns around the neck, below its middle. */
const NECK = -0.88
/** An avatar is seen from the front, so it only takes this share of a mood's movement. */
const CALM = 0.55
/** Wool flickers when it is drawn very small, so it is drawn up to twice as large, to this size. */
const SMOOTH_PIXELS = 256
/** Side of the sheet that all heads of one frame are drawn on. */
const SHEET = 1280
/** Seconds between two pictures of a small head, which moves only a few pixels. */
const SMALL_STEP = 1 / 32
const MAX_STEP = 1 / 24
const COLOR_EASE = 14
/** Heads that stay a drawing are painted a few per frame, or a long list of them would stutter. */
const SKETCHES_PER_FRAME = 4

/** Rounded corners of the avatar around a canvas, in px. */
const cornerOf = (canvas: HTMLCanvasElement) => {
  const { borderTopLeftRadius } = getComputedStyle(canvas.parentElement ?? canvas)
  const value = Number.parseFloat(borderTopLeftRadius)
  return borderTopLeftRadius.endsWith('%') ? (value / 100) * canvas.clientWidth : value
}

/** One head in one scene, which changes its face and colours for each portrait in turn. */
function createHeadStudio() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.setScissorTest(true)
  let sheet = SHEET
  renderer.setSize(sheet, sheet, false)

  const scene = new THREE.Scene()
  const lighting = createLighting(renderer, scene, { middle: 0, reach: 2.4, shadowSize: 512 })
  const uniforms = createUniforms()
  const materials = createMaterials(uniforms, renderer.capabilities.getMaxAnisotropy())
  const head = createHead(materials, { coarse: true })
  head.object.position.y = -NECK
  const neck = new THREE.Group()
  neck.position.y = NECK
  neck.rotation.order = 'YXZ'
  neck.add(head.object)
  scene.add(neck)

  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 40)
  const away = FRAME.size / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
  camera.position.set(0, FRAME.middle, away)

  const tracer = createPartTracer(renderer, scene, neck)
  const portraits = new Set<Portrait>()
  let frame = 0
  let last = 0

  const sizeOf = ({ canvas }: Portrait) =>
    Math.max(canvas.width, Math.min(canvas.width * 2, SMOOTH_PIXELS))

  /** Puts the head into the pose of a portrait, turned by some more degrees. */
  const pose = ({ look, rig }: Portrait, more = 0) => {
    const { body, ...face } = rig.pose(look.motion !== 'still')
    const turn = (degrees: number) => THREE.MathUtils.degToRad(degrees * CALM)
    const side = THREE.MathUtils.degToRad(AVATAR_TURNS[look.angle ?? 'front'] + more)
    neck.rotation.set(
      turn(body.headPitch),
      turn(body.headYaw) + side,
      turn(-body.headRoll - body.roll),
    )
    neck.position.y = NECK + body.lift * 0.3
    head.setFace(face)
  }

  /** Draws one head into a square of the sheet; `y` counts from its bottom. */
  const render = ({ canvas, palette }: Portrait, x: number, y: number, size: number) => {
    // loose fibres are one pixel thin, which is too thick on a small picture
    head.fuzz.visible = canvas.width >= SMOOTH_PIXELS
    materials.paint(palette)
    renderer.setViewport(x, y, size, size)
    renderer.setScissor(x, y, size, size)
    renderer.render(scene, camera)
  }

  /**
   * Draws as many of `queue` as fit on the sheet, in rows, and only then copies them out: reading
   * from a 3D canvas makes the graphics card finish, which is slow when done once per head.
   */
  const draw = (queue: readonly Portrait[]) => {
    const largest = Math.max(...queue.map(sizeOf))
    if (largest > sheet) {
      sheet = largest
      renderer.setSize(sheet, sheet, false)
    }
    const placed: { portrait: Portrait; x: number; y: number; size: number }[] = []
    const row = { x: 0, y: 0, height: 0 }
    for (const portrait of queue) {
      const size = sizeOf(portrait)
      if (row.x + size > sheet) Object.assign(row, { x: 0, y: row.y + row.height, height: 0 })
      if (row.y + size > sheet) break
      pose(portrait)
      render(portrait, row.x, row.y, size)
      placed.push({ portrait, x: row.x, y: row.y, size })
      row.x += size
      row.height = Math.max(row.height, size)
    }
    for (const { portrait, x, y, size } of placed) {
      const { canvas } = portrait
      const context = canvas.getContext('2d')
      if (context) {
        context.imageSmoothingQuality = 'high'
        context.clearRect(0, 0, canvas.width, canvas.height)
        const top = sheet - y - size
        context.drawImage(
          renderer.domElement,
          x,
          top,
          size,
          size,
          0,
          0,
          canvas.width,
          canvas.height,
        )
      }
      portrait.stale = false
      // to the back of the queue, so that those left over come first in the next frame
      if (portraits.delete(portrait)) portraits.add(portrait)
    }
  }

  /** Renders one head and paints its drawing over it, on `context`. */
  const paintOn = (context: CanvasRenderingContext2D, portrait: Portrait, drawing: Drawing) => {
    const { canvas } = portrait
    const pixels = sizeOf(portrait)
    const side = canvas.clientWidth
    const board = { width: side, height: side }
    const { frame, edge, cover, hasLight } = drawing.at(board)
    pose(portrait, drawing.turn())
    const contours: Contour[] = tracer.trace(camera)
    uniforms.uEdge.value.set(
      ...(cover === 1 ? edgeForShader(edge, board, { ratio: pixels / side }) : NO_EDGE),
    )
    render(portrait, 0, 0, pixels)
    uniforms.uEdge.value.set(...NO_EDGE)
    const paintHead = () =>
      context.drawImage(renderer.domElement, 0, sheet - pixels, pixels, pixels, 0, 0, side, side)
    const ratio = canvas.width / side
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.imageSmoothingQuality = 'high'
    context.clearRect(0, 0, side, side)
    if (!drawing.still) paintHead()
    paintDrawing(context, {
      board: { ...board, corner: cornerOf(canvas) },
      views: [{ left: 0, top: 0, ...board, contours }],
      order: drawing.order(),
      frame,
      plan: drawing.plan(),
      hasBoard: true,
      edge,
      hasLight,
      paintShapes: paintHead,
    })
    context.setTransform(1, 0, 0, 1, 0, 0)
  }

  /** A head that is being drawn has the sheet for itself. */
  const drawLines = (portrait: Portrait, drawing: Drawing) => {
    const { canvas } = portrait
    const context = canvas.getContext('2d')
    if (!context || canvas.clientWidth === 0) return
    if (!drawing.still) {
      paintOn(context, portrait, drawing)
      return
    }
    if (!portrait.sketch && drawing.isCovered()) {
      portrait.sketch = document.createElement('canvas')
      portrait.sketch.width = portrait.sketch.height = canvas.width
      const sketching = portrait.sketch.getContext('2d')
      if (sketching) paintOn(sketching, portrait, drawing)
    }
    draw([portrait])
    context.globalAlpha = drawing.at({ width: 1, height: 1 }).opacity
    if (portrait.sketch) context.drawImage(portrait.sketch, 0, 0)
    context.globalAlpha = 1
  }

  /** Draws a head from the first helper line to the finished picture. */
  const startDrawing = (portrait: Portrait, options: DrawingOptions) => {
    const held = portrait.look.look === 'soft-blueprint'
    // with nothing allowed to move, a head that is a drawing already stays as it is
    if (held && options.still) return
    portrait.drawing = createDrawing({
      ...options,
      held,
      isCovered: portrait.drawing?.isResting(),
      onCovered: () => {
        portrait.rig.openEyes()
        pose(portrait)
        return tracer.trace(camera)
      },
    })
    portrait.sketch = null
    invalidate()
  }

  /** Turns a head into its own drawing, or lets the light turn it back. */
  const setSoft = (portrait: Portrait, on: boolean, isInstant: boolean) => {
    const { drawing } = portrait
    if (isInstant) portrait.drawing = null
    if (!on) drawing?.release()
    else if (!isInstant && drawing?.isBeforeLight()) drawing.hold()
    else {
      startDrawing(portrait, { still: false })
      if (isInstant) portrait.drawing?.finishLines()
    }
    portrait.stale = true
    invalidate()
  }

  const loop = (time: number) => {
    frame = 0
    const delta = Math.max(time - last, 0) / 1000
    last = time
    for (const portrait of portraits) {
      const { look, rig, palette, goal, canvas, drawing } = portrait
      if (portrait.visible && drawing && !drawing.isResting()) {
        portrait.stale = true
        if (drawing.step(Math.min(delta, MAX_STEP))) continue
        // the light has passed: one more picture without lines, and it moves again
        portrait.drawing = null
        portrait.sketch = null
        portrait.stale = true
      }
      if (!portrait.visible || (look.motion === 'still' && !portrait.restless)) continue
      portrait.waited += delta
      if (canvas.width < SMOOTH_PIXELS && portrait.waited < SMALL_STEP) continue
      const step = Math.min(portrait.waited, MAX_STEP)
      portrait.waited = 0
      const fading = mixPalette(palette, goal, 1 - Math.exp(-COLOR_EASE * step))
      const moving = rig.step(step, movementOf(portrait)) || fading
      // one more picture after the last movement, so that it ends where it should
      portrait.stale ||= moving || portrait.restless
      portrait.restless = moving
    }
    const queue = [...portraits].filter(
      ({ canvas, visible, stale, drawing }) => visible && stale && !drawing && canvas.width > 0,
    )
    if (queue.length > 0) draw(queue)
    let sketches = 0
    for (const portrait of [...portraits]) {
      const { visible, stale, drawing } = portrait
      if (!visible || !stale || !drawing) continue
      if (drawing.isResting() && ++sketches > SKETCHES_PER_FRAME) continue
      drawLines(portrait, drawing)
      portrait.stale = false
      // to the back of the queue, as above
      if (portraits.delete(portrait)) portraits.add(portrait)
    }
    if (
      [...portraits].some(
        ({ visible, stale, restless, drawing, look }) =>
          visible &&
          (stale ||
            restless ||
            (drawing !== null && !drawing.isResting()) ||
            look.motion !== 'still'),
      )
    )
      frame = requestAnimationFrame(loop)
  }
  const pointer = trackPointer()
  const movementOf = ({ look, canvas }: Portrait) => {
    if (look.motion === 'mood') return undefined
    const place = look.lookAt ?? pointer.at
    return look.motion === 'follow' && place ? gazeAt(canvas, place) : {}
  }

  const invalidate = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }

  return {
    portraits,
    draw,
    startDrawing,
    setSoft,
    invalidate,
    dispose: () => {
      cancelAnimationFrame(frame)
      pointer.dispose()
      tracer.dispose()
      head.dispose()
      materials.dispose()
      lighting.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

let studio: ReturnType<typeof createHeadStudio> | undefined

/**
 * Draws a head into `canvas` and keeps it up to date. Browsers allow only a few 3D canvases per
 * page, so every portrait uses the same one and copies its picture out. Throws without WebGL.
 */
export function addPortrait(canvas: HTMLCanvasElement, look: HeadLook) {
  const { portraits, draw, startDrawing, setSoft, invalidate } = (studio ??= createHeadStudio())
  const rig = createRig(look.expression)
  // every other one starts half a step later, so that the work is spread over the frames
  const waited = portraits.size % 2 ? SMALL_STEP / 2 : 0
  const portrait: Portrait = {
    canvas,
    look,
    rig,
    palette: paletteOf(look.color, look.skin, look.eyeColor),
    goal: paletteOf(look.color, look.skin, look.eyeColor),
    visible: false,
    stale: true,
    restless: false,
    waited,
    drawing: null,
    sketch: null,
  }
  portraits.add(portrait)
  if (look.look === 'soft-blueprint') setSoft(portrait, true, true)

  const refresh = () => {
    portrait.stale = true
    invalidate()
  }
  const resize = new ResizeObserver(([{ contentRect }]) => {
    const ratio = Math.min(window.devicePixelRatio, 2)
    const size = Math.round(contentRect.width * ratio)
    if (size === canvas.width) return
    const resized = canvas.dataset.drawn === 'true'
    canvas.width = canvas.height = size
    portrait.sketch = null
    canvas.dataset.drawn = 'true'
    // a new size empties the canvas, so one that was on show is filled straight away
    if (resized && portrait.visible && !portrait.drawing) draw([portrait])
    else refresh()
  })
  resize.observe(canvas)
  const onScreen = new IntersectionObserver(([entry]) => {
    portrait.visible = entry.isIntersecting
    if (portrait.visible) invalidate()
  })
  onScreen.observe(canvas)

  return {
    update: (next: HeadLook) => {
      if (next.expression !== portrait.look.expression) rig.setExpression(next.expression)
      const wasSoft = portrait.look.look === 'soft-blueprint'
      const isSoft = next.look === 'soft-blueprint'
      portrait.look = next
      portrait.goal = paletteOf(next.color, next.skin, next.eyeColor)
      portrait.restless = !next.instant
      if (next.instant) {
        rig.settle()
        portrait.palette = paletteOf(next.color, next.skin, next.eyeColor)
      }
      if (isSoft !== wasSoft) setSoft(portrait, isSoft, next.instant)
      refresh()
    },
    drawHead: (options: DrawingOptions) => startDrawing(portrait, options),
    remove: () => {
      resize.disconnect()
      onScreen.disconnect()
      portraits.delete(portrait)
      if (portraits.size > 0) return
      studio?.dispose()
      studio = undefined
    },
  }
}

export type HeadPortrait = ReturnType<typeof addPortrait>
