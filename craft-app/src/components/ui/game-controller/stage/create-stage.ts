import * as THREE from 'three'

import { CONTROLLER_ANGLES, CONTROLLER_SHEET } from '../game-controller.constants'
import type {
  ControllerColor,
  ControllerLook,
  ControllerState,
  ControllerView,
} from '../game-controller.types'
import { createController, type ModelLook } from '../model/game-controller'
import { apartClip, playingClip, rumbleClip } from '../motion/clips'
import { createContactShadow } from './contact-shadow'
import { createLighting } from './lighting'
import { createMaterials } from './materials'

const FIELD_OF_VIEW = 22
/** How far the controller hangs over the floor. */
const HOVER = 0.14
/** Air around the picture, as a share of its size. */
const MARGIN = 1.22
/** How much wider and taller the picture is when the parts are pulled off. */
const APART = { width: 1.45, height: 1.5 }
/** Degrees per dragged pixel, how much of a throw is left each frame, and degrees a second. */
const DRAG = 0.4
const GLIDE = 0.93
const SPIN = 14
/** How fast the camera turns to a view and the picture widens. Higher arrives sooner. */
const TURN = 7
const WIDEN = 5
/** Seconds one clip takes to hand over to the next, or a loop to die away. */
const FADE = 0.3
const MAX_STEP = 1 / 30
const SPLIT: readonly ModelLook[] = ['wire', 'clay', 'colour']

type Changed = Exclude<ControllerState, 'whole'>
type Angle = { turn: number; lift: number }

/** Undoing is quicker than doing: it is the way out. A loop has no way back, it fades. */
const WAYS: Record<Changed, { loops: boolean; leave: number }> = {
  apart: { loops: false, leave: -1.6 },
  playing: { loops: true, leave: 0 },
  rumble: { loops: true, leave: 0 },
}

type StageOptions = { host: HTMLElement; color: ControllerColor }

export type ControllerStage = ReturnType<typeof createStage>

/** The scene behind `GameController`. It draws only while something moves. Throws without WebGL. */
export function createStage({ host, color }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const materials = createMaterials(color)
  const model = createController(materials)
  model.object.position.y = HOVER - model.bottom
  const lighting = createLighting(renderer, scene, model.height)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.12 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  const contact = createContactShadow()
  scene.add(model.object, ground, contact.object)
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.5, 100)
  /** The picture's middle: half-way up the controller. */
  const middle = HOVER + model.height / 2

  // --- what the controller is doing --------------------------------------------------------------------
  const mixer = new THREE.AnimationMixer(model.object)
  const clips: Record<Changed, THREE.AnimationClip> = {
    apart: apartClip(model.object),
    playing: playingClip(model.object),
    rumble: rumbleClip(),
  }
  let state: ControllerState = 'whole'
  let active: { state: Changed; action: THREE.AnimationAction } | null = null
  /** Clips on their way out, with the seconds they have left. */
  let fading: { action: THREE.AnimationAction; left: number }[] = []
  /** 0 at rest, 1 with the parts pulled off: how much room the picture needs. */
  let spread = 0

  const start = (next: Changed) => {
    const action = mixer.clipAction(clips[next])
    action.setLoop(WAYS[next].loops ? THREE.LoopRepeat : THREE.LoopOnce, Infinity)
    action.clampWhenFinished = true
    action.reset().play()
    return action
  }
  const dismiss = (action: THREE.AnimationAction) => {
    action.fadeOut(FADE)
    fading.push({ action, left: FADE })
  }

  /** Goes to a state, over time or at once. */
  const go = (next: ControllerState, animated: boolean) => {
    state = next
    if (!animated) {
      mixer.stopAllAction()
      fading = []
      active = null
      // a loop that may not move is the pose it starts from: the controller at rest
      if (next !== 'whole' && !WAYS[next].loops) {
        const action = start(next)
        action.time = action.getClip().duration
        mixer.update(0)
        action.paused = true
        active = { state: next, action }
      }
      spread = next === 'apart' ? 1 : 0
      return
    }
    if (active && active.state === next) {
      // turned round half-way: carry on forwards from where it is
      active.action.timeScale = 1
      active.action.paused = false
      return
    }
    if (next === 'whole') {
      if (!active) return
      if (WAYS[active.state].loops) {
        dismiss(active.action)
        active = null
      } else {
        active.action.timeScale = WAYS[active.state].leave
        active.action.paused = false
      }
      return
    }
    // from one changed state to another: the old clip fades while the new one plays
    if (active) dismiss(active.action)
    const action = start(next)
    if (active) action.fadeIn(FADE)
    active = { state: next, action }
  }

  // --- drawing ---------------------------------------------------------------------------------------
  const size = { width: 0, height: 0 }
  let angle: Angle = { ...CONTROLLER_ANGLES.angle }
  let goal: Angle | null = null
  let view: ControllerView = 'angle'
  let look: ControllerLook = 'colour'
  let alive = false
  let spinning = false
  let visible = true
  let drag: { id: number; x: number; y: number } | null = null

  /** Puts the camera at an angle, for a picture of the given shape. */
  const aim = ({ turn, lift }: Angle, aspect: number) => {
    const width = model.width * THREE.MathUtils.lerp(1, APART.width, spread)
    const height = (model.height + HOVER) * THREE.MathUtils.lerp(1, APART.height, spread)
    const tall = Math.max(height, width / aspect) * MARGIN
    const away = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const [around, up] = [turn, lift].map(THREE.MathUtils.degToRad)
    camera.aspect = aspect
    camera.position.set(
      Math.sin(around) * Math.cos(up) * away,
      middle + Math.sin(up) * away,
      Math.cos(around) * Math.cos(up) * away,
    )
    camera.lookAt(0, middle, 0)
    camera.updateProjectionMatrix()
    lighting.turn(around)
  }

  const draw = () => {
    const { width, height } = size
    if (!width || !height) return
    contact.object.scale.setScalar(model.width * THREE.MathUtils.lerp(1.15, 2, spread))
    contact.setStrength(THREE.MathUtils.lerp(0.75, 0.3, spread))
    renderer.setScissorTest(true)

    if (view === 'sheet') {
      // four pictures in one canvas: each gets its own corner and its own camera angle
      model.setLook(look === 'split' ? 'colour' : look)
      const [cellWidth, cellHeight] = [width / 2, height / 2]
      CONTROLLER_SHEET.forEach((name, index) => {
        const x = (index % 2) * cellWidth
        // the canvas counts from the bottom
        const y = index < 2 ? cellHeight : 0
        renderer.setViewport(x, y, cellWidth, cellHeight)
        renderer.setScissor(x, y, cellWidth, cellHeight)
        aim(CONTROLLER_ANGLES[name], cellWidth / cellHeight)
        renderer.render(scene, camera)
      })
      return
    }

    aim(angle, width / height)
    renderer.setViewport(0, 0, width, height)
    const strips = look === 'split' ? SPLIT : [look]
    strips.forEach((strip, index) => {
      // one picture, cut into strips that each show another look
      model.setLook(strip)
      renderer.setScissor((width * index) / strips.length, 0, width / strips.length, height)
      renderer.render(scene, camera)
    })
  }

  let frame = 0
  let last = 0
  const loop = (time: number) => {
    frame = 0
    // the first frame's clock can be a moment before the call that asked for it: a step back in
    // time would end a clip that has only just begun
    const delta = THREE.MathUtils.clamp((time - last) / 1000, 0, MAX_STEP)
    last = time

    const playing = (active !== null && !active.action.paused) || fading.length > 0
    if (playing) mixer.update(delta)
    fading = fading.filter((entry) => {
      entry.left -= delta
      if (entry.left <= 0) entry.action.stop()
      return entry.left > 0
    })

    const wanted = state === 'apart' ? 1 : 0
    const widening = Math.abs(wanted - spread) > 0.002
    if (widening) spread = THREE.MathUtils.damp(spread, wanted, WIDEN, delta)

    const turning = alive && spinning && !drag && view !== 'sheet'
    if (turning) angle.turn += SPIN * delta
    if (goal) {
      angle = {
        turn: THREE.MathUtils.damp(angle.turn, goal.turn, TURN, delta),
        lift: THREE.MathUtils.damp(angle.lift, goal.lift, TURN, delta),
      }
      if (Math.abs(goal.turn - angle.turn) + Math.abs(goal.lift - angle.lift) < 0.05) {
        angle = goal
        goal = null
      }
    }
    const blending = materials.step(delta)

    draw()
    if (visible && (playing || widening || turning || goal || blending)) {
      frame = requestAnimationFrame(loop)
    }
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
    draw()
  })
  resize.observe(host)
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) invalidate()
  })
  onScreen.observe(host)

  // --- dragging --------------------------------------------------------------------------------------
  let throwing = { x: 0, y: 0 }
  let glideFrame = 0
  const turnBy = (dx: number, dy: number) => {
    // the sheet's pictures are fixed: that is what a sheet is for
    if (view === 'sheet') return
    goal = null
    angle = {
      turn: angle.turn - dx * DRAG,
      lift: THREE.MathUtils.clamp(angle.lift + dy * DRAG, -20, 80),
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
    if (drag || event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    throwing = { x: 0, y: 0 }
    // a controller that was taken in the hand stays where it was put
    spinning = false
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
    if (alive) glide()
  }
  host.addEventListener('pointerdown', handleDown)
  host.addEventListener('pointermove', handleMove)
  host.addEventListener('pointerup', handleUp)
  host.addEventListener('pointercancel', handleUp)

  return {
    turnBy,
    setColor: (name: ControllerColor, animated: boolean) => {
      materials.setColor(name, animated)
      invalidate()
    },
    setLook: (next: ControllerLook) => {
      look = next
      invalidate()
    },
    setView: (next: ControllerView, animated: boolean) => {
      view = next
      if (next !== 'sheet') {
        const to = CONTROLLER_ANGLES[next]
        // the short way round, from wherever it was dragged or has spun to
        const away = THREE.MathUtils.euclideanModulo(to.turn - angle.turn + 180, 360) - 180
        goal = { turn: angle.turn + away, lift: to.lift }
        if (!animated) {
          angle = goal
          goal = null
        }
      }
      invalidate()
    },
    setState: (next: ControllerState, animated: boolean) => {
      go(next, animated)
      invalidate()
    },
    setSpin: (on: boolean) => {
      spinning = on
      if (on) goal = null
      invalidate()
    },
    setAnimated: (on: boolean) => {
      alive = on
      invalidate()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(glideFrame)
      resize.disconnect()
      onScreen.disconnect()
      host.removeEventListener('pointerdown', handleDown)
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerup', handleUp)
      host.removeEventListener('pointercancel', handleUp)
      mixer.stopAllAction()
      mixer.uncacheRoot(model.object)
      model.dispose()
      materials.dispose()
      ground.geometry.dispose()
      ground.material.dispose()
      contact.dispose()
      lighting.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
