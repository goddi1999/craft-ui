import { animate } from 'motion/react'
import * as THREE from 'three'

import {
  createDrawing,
  createPartTracer,
  edgeForShader,
  NO_EDGE,
  paintDrawing,
  type Drawing,
  type DrawingFrame,
  type DrawingOptions,
} from '../drawing'
import { createBuddy } from '../model/buddy'
import { createRig } from '../motion/rig'
import { BLUEPRINT_COLORS, PART_LABELS } from '../mushroom-buddy.constants'
import type {
  BuddyColor,
  BuddyExpression,
  BuddyEyeColor,
  BuddySkin,
  BuddyTheme,
  BuddyView,
  BuddyWalk,
} from '../mushroom-buddy.types'
import { createLighting } from './lighting'
import { createGroundMaterial, createMaterials, createUniforms } from './materials'

const FIELD_OF_VIEW = 20
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
/** Height of the picture in units; the buddy is 4.4 tall, and jumps. */
const FRAME = { middle: 2.3, height: 5.6, width: 4.4, sheetWidth: 4.4 } as const
/** Degrees per dragged pixel, and how much of a throw is left each frame. */
const DRAG = 0.4
const GLIDE = 0.93
const MAX_STEP = 1 / 30
/** Seconds the calm face of a shock is shown where nothing may move. */
const CALM_SHOCK = 1.2

type Angle = { turn: number; lift: number }
const ANGLES: Record<Exclude<BuddyView, 'sheet'>, Angle> = {
  front: { turn: 0, lift: 3 },
  angle: { turn: 30, lift: 7 },
  side: { turn: 90, lift: 3 },
  back: { turn: 180, lift: 3 },
}
const SHEET = [ANGLES.front, ANGLES.side, ANGLES.back, { turn: 45, lift: 3 }] as const

type StageOptions = {
  /** Holds the canvas. */
  host: HTMLElement
  /** The sheet of paper behind the blueprint; it is revealed along with the sweep. */
  paper: HTMLElement
  /** Lies over everything; the buddy is drawn on it, line by line. */
  board: HTMLCanvasElement
  expression: BuddyExpression
  view: BuddyView
  /** Where each label should point, in px, after every frame that shows the blueprint. */
  onAnchors: (points: readonly { x: number; y: number }[]) => void
}

export type BuddyStage = ReturnType<typeof createStage>

/**
 * The scene behind `MushroomBuddy`. While it is animated and on screen it draws every frame, and
 * otherwise only when something has changed. Throws when the browser has no WebGL.
 */
export function createStage({ host, paper, board, expression, view, onAnchors }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.setScissorTest(true)
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const lighting = createLighting(renderer, scene, { middle: 2, reach: 4 })

  const uniforms = createUniforms()
  const materials = createMaterials(uniforms, renderer.capabilities.getMaxAnisotropy())
  const buddy = createBuddy(materials)
  scene.add(buddy.root)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), createGroundMaterial(uniforms))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = 0.002
  scene.add(ground)

  const rig = createRig(expression)
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 100)

  // --- picture ---------------------------------------------------------------------------------
  const size = { width: 0, height: 0 }
  let angle: Angle = { ...ANGLES[view === 'sheet' ? 'front' : view] }
  let sheet = view === 'sheet'
  let sweep = 0
  let apart = 0
  /** How far the buddy lies down, 0 to 1: the picture comes down and widens with it. */
  let lying = 0
  let alive = false

  const aim = ({ turn, lift }: Angle, aspect: number) => {
    const width = sheet ? FRAME.sheetWidth : FRAME.width
    const frame = {
      height: FRAME.height + apart * 2.2 - lying * 1.0,
      width: width + apart * 1.4 + lying * 2.2,
    }
    const tall = Math.max(frame.height, frame.width / aspect)
    const away = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const [a, e] = [turn, lift].map(THREE.MathUtils.degToRad)
    const middle = FRAME.middle + apart * 0.35 - lying * 0.9
    camera.aspect = aspect
    camera.position.set(
      Math.sin(a) * Math.cos(e) * away,
      middle + Math.sin(e) * away,
      Math.cos(a) * Math.cos(e) * away,
    )
    camera.lookAt(0, middle, 0)
    camera.updateProjectionMatrix()
    // the studio turns with the camera, so that the back is lit as well as the front
    lighting.turn(a)
  }

  /** Every picture of the buddy on the canvas, turned by some degrees; `top` counts from above. */
  const viewsAt = (turn: number) => {
    const { width, height } = size
    if (!sheet)
      return [{ angle: { ...angle, turn: angle.turn + turn }, left: 0, top: 0, width, height }]
    // four in a row, or two by two in a narrow picture
    const columns = width / height > 1.2 ? 4 : 2
    const [w, h] = [width / columns, height / (4 / columns)]
    return SHEET.map((view, i) => ({
      angle: { ...view, turn: view.turn + turn },
      left: (i % columns) * w,
      top: Math.floor(i / columns) * h,
      width: w,
      height: h,
    }))
  }
  type View = ReturnType<typeof viewsAt>[number]

  const renderInto = ({ angle, left, top, width, height }: View) => {
    const bottom = size.height - top - height
    aim(angle, width / height)
    renderer.setViewport(left, bottom, width, height)
    renderer.setScissor(left, bottom, width, height)
    renderer.render(scene, camera)
  }

  // --- the buddy as a drawing ------------------------------------------------------------------
  const tracer = createPartTracer(renderer, scene, buddy.root)
  const boardContext = board.getContext('2d')
  let drawing: Drawing | null = null
  /** The finished drawing, for those who see it stand still. */
  let sketch: HTMLCanvasElement | null = null

  const traced = (turn: number) =>
    viewsAt(turn).map((view) => {
      aim(view.angle, view.width / view.height)
      return { ...view, contours: tracer.trace(camera) }
    })

  /** Renders the toy and paints the drawing over it, on `context`. */
  const paintOn = (context: CanvasRenderingContext2D, current: Drawing) => {
    const ratio = renderer.getPixelRatio()
    const { frame, edge, isDrawn, hasLight, turn } = current.at(size)
    const views: DrawingFrame['views'] = traced(turn)
    uniforms.uEdge.value.set(...(isDrawn ? edgeForShader(edge, size, { ratio }) : NO_EDGE))
    viewsAt(turn).forEach(renderInto)
    uniforms.uEdge.value.set(...NO_EDGE)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, size.width, size.height)
    paintDrawing(context, {
      board: { ...size, corner: 0 },
      views,
      order: current.order,
      frame,
      edge,
      hasLight,
      paintShapes: () => context.drawImage(renderer.domElement, 0, 0, size.width, size.height),
    })
  }

  const drawOnBoard = (current: Drawing) => {
    if (!boardContext) return
    if (!current.still) {
      paintOn(boardContext, current)
      return
    }
    if (!sketch) {
      sketch = document.createElement('canvas')
      sketch.width = board.width
      sketch.height = board.height
      const context = sketch.getContext('2d')
      if (context) paintOn(context, current)
    }
    viewsAt(0).forEach(renderInto)
    boardContext.setTransform(1, 0, 0, 1, 0, 0)
    boardContext.clearRect(0, 0, board.width, board.height)
    boardContext.globalAlpha = current.at(size).opacity
    boardContext.drawImage(sketch, 0, 0)
    boardContext.globalAlpha = 1
  }

  const clearBoard = () => {
    drawing = null
    sketch = null
    boardContext?.setTransform(1, 0, 0, 1, 0, 0)
    boardContext?.clearRect(0, 0, board.width, board.height)
  }

  const point = new THREE.Vector3()
  const draw = () => {
    const { width, height } = size
    if (!width || !height) return
    const pose = rig.pose(alive)
    buddy.setPose(pose)
    lying = Math.abs(Math.sin(THREE.MathUtils.degToRad(pose.body.pitch)))
    const { uStrength } = (ground.material as THREE.ShaderMaterial).uniforms
    // lying, the hat is on the floor however high the hips are
    const above = Math.max(pose.body.lift, 0) * Math.cos(THREE.MathUtils.degToRad(pose.body.pitch))
    uStrength.value = (1 - apart) / (1 + above * 2.5)
    // in the same frame as the canvas, so that the two edges of the sweep stay together
    paper.style.clipPath = `inset(0 ${(1 - sweep) * 100}% 0 0)`

    if (drawing) {
      drawOnBoard(drawing)
      return
    }
    viewsAt(0).forEach(renderInto)
    if (sheet || sweep === 0) return
    onAnchors(
      PART_LABELS.map(({ part }) => {
        buddy.anchor(part, point).project(camera)
        return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height }
      }),
    )
  }

  let frame = 0
  let visible = true
  let last = 0
  const loop = (time: number) => {
    frame = 0
    const delta = Math.min((time - last) / 1000, MAX_STEP)
    if (drawing && !drawing.step(delta)) clearBoard()
    if (alive) {
      // it holds still for the pen, and wakes up as soon as the light has passed
      if (!drawing) rig.step(delta)
      materials.fade(1 - Math.exp(-10 * delta))
    }
    if ((alive || drawing) && visible) frame = requestAnimationFrame(loop)
    last = time
    draw()
  }
  const invalidate = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    size.width = contentRect.width
    size.height = contentRect.height
    if (!size.width || !size.height) return
    renderer.setSize(size.width, size.height, false)
    board.width = renderer.domElement.width
    board.height = renderer.domElement.height
    sketch = null
    uniforms.uSweep.value = sweep * renderer.domElement.width
    // straight away, or the canvas would be empty until the next frame
    draw()
  })
  resize.observe(host)
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) invalidate()
  })
  onScreen.observe(host)

  // --- movement --------------------------------------------------------------------------------
  const running: Partial<Record<'angle' | 'sweep' | 'apart', { stop: () => void }>> = {}
  /** Goes from 0 to 1 in `duration` seconds, taking over from the last run of the same name. */
  const run = (name: keyof typeof running, duration: number, update: (t: number) => void) => {
    running[name]?.stop()
    const onUpdate = (t: number) => {
      update(t)
      invalidate()
    }
    if (duration === 0) onUpdate(1)
    else running[name] = animate(0, 1, { duration, ease: EASE_IN_OUT, onUpdate })
  }

  // --- dragging --------------------------------------------------------------------------------
  let drag: { id: number; x: number; y: number } | null = null
  let calm = 0
  let throwing = { x: 0, y: 0 }
  let glideFrame = 0
  const turnBy = (dx: number, dy: number) => {
    running.angle?.stop()
    angle = {
      turn: angle.turn - dx * DRAG,
      lift: THREE.MathUtils.clamp(angle.lift + dy * DRAG, -20, 70),
    }
    invalidate()
  }
  const glide = () => {
    if (drag || Math.hypot(throwing.x, throwing.y) < 0.1) return
    throwing = { x: throwing.x * GLIDE, y: throwing.y * GLIDE }
    turnBy(throwing.x, throwing.y)
    glideFrame = requestAnimationFrame(glide)
  }
  const handleDown = (event: PointerEvent) => {
    if (drag || sheet || event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    throwing = { x: 0, y: 0 }
    host.setPointerCapture(event.pointerId)
  }
  const handleMove = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return
    throwing = { x: event.clientX - drag.x, y: event.clientY - drag.y }
    drag = { id: drag.id, x: event.clientX, y: event.clientY }
    turnBy(throwing.x, throwing.y)
  }
  const handleUp = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return
    drag = null
    glide()
  }
  host.addEventListener('pointerdown', handleDown)
  host.addEventListener('pointermove', handleMove)
  host.addEventListener('pointerup', handleUp)
  host.addEventListener('pointercancel', handleUp)

  return {
    turnBy,
    setExpression: (next: BuddyExpression) => {
      window.clearTimeout(calm)
      rig.setExpression(next)
      if (!alive) rig.settle()
      invalidate()
    },
    /** Plays the shock take; where nothing may move, the stunned face is all there is. */
    shock: (done: () => void) => {
      window.clearTimeout(calm)
      clearBoard()
      if (alive) rig.shock(done)
      else calm = window.setTimeout(done, CALM_SHOCK * 1000)
      invalidate()
    },
    /** Draws the buddy from the first helper line to the finished toy. A new drawing takes over. */
    drawBuddy: (options: DrawingOptions) => {
      clearBoard()
      if (!size.width || !size.height) return
      rig.openEyes()
      buddy.setPose(rig.pose(alive))
      const contours = traced(0).flatMap((view) => view.contours)
      drawing = createDrawing(contours, options)
      invalidate()
    },
    setWalk: (walk: BuddyWalk, pace: number) => {
      rig.setWalk(walk, pace)
      if (!alive) rig.settle()
      invalidate()
    },
    setColors: (hat: BuddyColor, skin: BuddySkin, eye: BuddyEyeColor) => {
      materials.setColors(hat, skin, eye)
      if (!alive) materials.fade(1)
      invalidate()
    },
    setAnimated: (on: boolean) => {
      alive = on
      if (!on) {
        rig.settle()
        materials.fade(1)
      }
      invalidate()
    },
    setTheme: (theme: BuddyTheme) => {
      const { paper, ink } = BLUEPRINT_COLORS[theme]
      materials.setPaper(paper, ink)
      invalidate()
    },
    setBlueprint: (on: boolean, duration: number) => {
      const from = sweep
      run('sweep', duration, (t) => {
        sweep = from + ((on ? 1 : 0) - from) * t
        uniforms.uSweep.value = sweep * renderer.domElement.width
      })
    },
    setOpen: (on: boolean, duration: number) => {
      const from = apart
      run('apart', duration, (t) => {
        apart = from + ((on ? 1 : 0) - from) * t
        buddy.setApart(apart)
      })
    },
    setView: (next: BuddyView, duration: number) => {
      sheet = next === 'sheet'
      invalidate()
      if (next === 'sheet') return
      const from = angle
      const to = ANGLES[next]
      // the short way around
      const turn = THREE.MathUtils.euclideanModulo(to.turn - from.turn + 180, 360) - 180
      run('angle', duration, (t) => {
        angle = { turn: from.turn + turn * t, lift: from.lift + (to.lift - from.lift) * t }
      })
    },
    dispose: () => {
      window.clearTimeout(calm)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(glideFrame)
      Object.values(running).forEach((item) => item.stop())
      resize.disconnect()
      onScreen.disconnect()
      host.removeEventListener('pointerdown', handleDown)
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerup', handleUp)
      host.removeEventListener('pointercancel', handleUp)
      tracer.dispose()
      buddy.dispose()
      materials.dispose()
      ground.geometry.dispose()
      ground.material.dispose()
      lighting.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
