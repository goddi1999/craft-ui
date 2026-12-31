import { animate } from 'motion/react'
import * as THREE from 'three'

import { createPartTracer, type DrawingOptions } from '../drawing'
import { createBuddy } from '../model/buddy'
import { createRig } from '../motion/rig'
import { BLUEPRINT_COLORS, PART_LABELS } from '../mushroom-buddy.constants'
import type { BuddyExpression, BuddyTheme, BuddyView, BuddyWalk } from '../mushroom-buddy.types'
import { changeBetween, type Character } from './change'
import { createEasel } from './easel'
import { createLighting } from './lighting'
import { createGroundMaterial, createMaterials, createUniforms, SURFACE_NAMES } from './materials'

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
/** How fast it comes to rest for the pen, and gets going again. */
const HOLD_EASE = 9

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
  /** The look that was asked for last, and the mood on show. */
  let wanted: Character | null = null
  let mood = expression
  /** How fast it moves: 1 as ever, 0 while it holds still for the pen. */
  let liveliness = 1

  const setMood = (next: BuddyExpression) => {
    if (next === mood) return
    mood = next
    rig.setExpression(next)
  }
  const setColors = ({ color, skin, eyeColor }: Character) =>
    materials.setColors(color, skin, eyeColor)

  const easel = createEasel({
    board,
    renderer,
    uniforms,
    materials,
    size,
    trace: (turn, isWanted) => {
      if (!size.width || !size.height) return []
      return viewsAt(turn).map((view) => {
        aim(view.angle, view.width / view.height)
        return { ...view, contours: tracer.trace(camera, isWanted) }
      })
    },
    render: (turn) => viewsAt(turn).forEach(renderInto),
    dress: (look, isHidden) => {
      if (look.expression !== mood) {
        setMood(look.expression)
        // nobody sees it get there
        if (isHidden) rig.settle()
      }
      rig.openEyes()
      buddy.setPose(rig.pose(alive))
      setColors(look)
      materials.fade(1)
    },
    onChange: () => invalidate(),
  })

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

    if (easel.isBusy()) easel.paint()
    else viewsAt(0).forEach(renderInto)
    if (sheet || sweep === 0) return
    aim(angle, width / height)
    camera.updateMatrixWorld()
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
    // after a pause the browser can hand over a time from before it, and springs explode backwards
    const delta = Math.min(Math.max(time - last, 0) / 1000, MAX_STEP)
    easel.step(delta)
    const goal = easel.needsStill() ? 0 : 1
    liveliness += (goal - liveliness) * (1 - Math.exp(-HOLD_EASE * delta))
    if (alive) {
      rig.step(delta * liveliness)
      materials.fade(1 - Math.exp(-10 * delta))
    }
    if ((alive || easel.isMoving()) && visible) frame = requestAnimationFrame(loop)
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
    easel.resize(renderer.domElement.width, renderer.domElement.height)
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
    /**
     * Changes the hat, the skin, the eyes and the mood. `isDrawn` draws what is new; otherwise the
     * colours fade and the mood is acted.
     */
    setCharacter: (next: Character, isDrawn: boolean) => {
      window.clearTimeout(calm)
      const before = wanted
      wanted = next
      const change = before && changeBetween(before, next)
      if (change && isDrawn && !easel.isSoft() && next.expression !== 'shocked') {
        easel.request({ ...change, look: next, still: false })
        return
      }
      if (!easel.amend(next)) {
        setMood(next.expression)
        if (change || !before) setColors(next)
        if (!before || !alive) materials.fade(1)
        if (!alive) rig.settle()
      }
      invalidate()
    },
    /** Plays the shock take; where nothing may move, the stunned face is all there is. */
    shock: (done: () => void) => {
      window.clearTimeout(calm)
      easel.finish()
      if (alive) rig.shock(done)
      else calm = window.setTimeout(done, CALM_SHOCK * 1000)
      invalidate()
    },
    /** Draws the buddy from the first helper line to the finished toy. */
    drawBuddy: (options: DrawingOptions) => {
      if (!wanted) return
      easel.request({ ...options, kind: 'character', surfaces: SURFACE_NAMES, look: wanted })
    },
    /** Turns the buddy into its own drawing, in any mood and pose, and back again. */
    setSoftBlueprint: (on: boolean, isInstant: boolean) => {
      if (!wanted) return
      easel.setSoft(on, wanted, isInstant)
    },
    setWalk: (walk: BuddyWalk, pace: number) => {
      rig.setWalk(walk, pace)
      if (!alive) rig.settle()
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
