import * as THREE from 'three'

import { assembleClip } from '../motion/assemble'
import { collapseClip } from '../motion/collapse'
import { loadClip } from '../motion/load'
import { createStool, type Stool } from '../model/stool'
import { createWeight } from '../model/weight'
import { STOOL_BLUEPRINTS, STOOL_HEIGHT } from '../wooden-stool.constants'
import type {
  StoolLook,
  StoolShape,
  StoolState,
  StoolTheme,
  StoolWood,
} from '../wooden-stool.types'
import { createContactShadow } from './contact-shadow'
import { createLighting } from './lighting'
import { createWood } from './wood'

const FIELD_OF_VIEW = 22
/** The seat is 1 wide. */
const RADIUS = 0.5
const START = { turn: 28, lift: 18 } as const
/** Degrees per dragged pixel, how much of a throw is left each frame, and degrees a second. */
const DRAG = 0.4
const GLIDE = 0.93
const SPIN = 14
/** How fast the picture widens when the pieces fall apart. */
const WIDEN = 5
const MAX_STEP = 1 / 30

type Changed = Exclude<StoolState, 'whole'>

/**
 * Each state is one clip. The stool is whole at one end of it; `enter` and `leave` are the speeds
 * there and back. Undoing is quicker than doing: it is the way out.
 */
const WAYS: Record<Changed, { wholeAtEnd: boolean; enter: number; leave: number }> = {
  apart: { wholeAtEnd: true, enter: -1.5, leave: 1 },
  loaded: { wholeAtEnd: false, enter: 1, leave: -1.7 },
  broken: { wholeAtEnd: false, enter: 1, leave: -1.8 },
}

type StageOptions = {
  host: HTMLElement
  wood: StoolWood
  height: number
  shape: StoolShape
}

export type StoolStage = ReturnType<typeof createStage>

/** The scene behind `WoodenStool`. It draws only while something moves. Throws without WebGL. */
export function createStage({ host, wood: firstWood, height, shape }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const lighting = createLighting(renderer, scene, 1.6)
  const wood = createWood(firstWood)
  wood.setUnit(RADIUS)
  const lines = new THREE.LineBasicMaterial({ color: STOOL_BLUEPRINTS.blue.ink })
  const weight = createWeight(RADIUS, lines)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.13 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  const contact = createContactShadow()
  scene.add(ground, contact.object)
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.5, 100)

  // --- the stool, and the clip of what is happening to it --------------------------------------
  let stool: Stool
  let mixer: THREE.AnimationMixer
  let clips: Record<Changed, THREE.AnimationClip>
  let active: { state: Changed; action: THREE.AnimationAction } | null = null
  let state: StoolState = 'whole'
  let drawn = false
  /** Half the width the picture has to show. */
  let reach = 0

  /** Wide while the pieces lie around, and until they are all back. */
  const wanted = () =>
    state === 'broken' || (active?.state === 'broken' && !active.action.paused)
      ? stool.spread
      : stool.footprint

  /** Goes to a state, over time or at once. Only one clip plays; the others leave no trace. */
  const go = (next: StoolState, animated: boolean) => {
    state = next
    if (active && (next !== active.state || !animated) && (next !== 'whole' || !animated)) {
      // back to whole in no time: stopping a clip puts every part where it was
      active.action.stop()
      active = null
    }
    if (next === 'whole') {
      if (active) {
        active.action.timeScale = WAYS[active.state].leave
        active.action.paused = false
      }
    } else {
      const way = WAYS[next]
      if (!active) {
        const action = mixer.clipAction(clips[next])
        action.setLoop(THREE.LoopOnce, 1)
        action.clampWhenFinished = true
        action.reset().play()
        action.time = way.wholeAtEnd ? action.getClip().duration : 0
        active = { state: next, action }
      }
      const { action } = active
      action.timeScale = way.enter
      action.paused = false
      if (!animated) {
        action.time = way.wholeAtEnd ? 0 : action.getClip().duration
        mixer.update(0)
        action.paused = true
      }
    }
    if (!animated) reach = wanted()
  }

  const clear = () => {
    mixer.stopAllAction()
    mixer.uncacheRoot(stool.object)
    scene.remove(stool.object)
    stool.dispose()
    active = null
  }
  const build = (ratio: number, form: StoolShape) => {
    if (stool) clear()
    stool = createStool(
      {
        height: THREE.MathUtils.clamp(ratio, STOOL_HEIGHT.min, STOOL_HEIGHT.max) * RADIUS * 2,
        radius: RADIUS,
        shape: form,
      },
      { ...wood, lines },
    )
    stool.setDrawn(drawn)
    stool.object.add(weight.object)
    scene.add(stool.object)
    mixer = new THREE.AnimationMixer(stool.object)
    clips = {
      apart: assembleClip(stool),
      loaded: loadClip(stool, weight.object.name),
      broken: collapseClip(stool),
    }
    // a new stool is in the state the old one was in
    go(state, false)
  }
  build(height, shape)

  // --- drawing ---------------------------------------------------------------------------------
  const size = { width: 0, height: 0 }
  let angle: { turn: number; lift: number } = { ...START }
  let alive = false
  let spinning = false
  let visible = true
  let drag: { id: number; x: number; y: number } | null = null

  const draw = () => {
    if (!size.width || !size.height) return
    const aspect = size.width / size.height
    // room for the seat when it is lifted off, and for the weight
    const tall = Math.max(stool.height * 1.75, (reach * 2 + 1.4) / aspect)
    const away = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const [turn, lift] = [angle.turn, angle.lift].map(THREE.MathUtils.degToRad)
    const middle = stool.height * 0.62
    camera.aspect = aspect
    camera.position.set(
      Math.sin(turn) * Math.cos(lift) * away,
      middle + Math.sin(lift) * away,
      Math.cos(turn) * Math.cos(lift) * away,
    )
    camera.lookAt(0, middle, 0)
    camera.updateProjectionMatrix()
    // one stool darkens the floor under it; scattered pieces only a little
    contact.object.scale.setScalar(reach * 3.2)
    contact.setStrength((stool.footprint / reach) ** 2)
    lighting.turn(turn)
    renderer.render(scene, camera)
  }

  let frame = 0
  let last = 0
  const loop = (time: number) => {
    frame = 0
    // the first frame's clock can be a moment before the call that asked for it: a step back in
    // time would end a clip that has only just begun
    const delta = THREE.MathUtils.clamp((time - last) / 1000, 0, MAX_STEP)
    last = time
    const playing = active !== null && !active.action.paused
    if (playing) mixer.update(delta)
    const widening = Math.abs(wanted() - reach) > 0.002
    if (widening) reach = THREE.MathUtils.damp(reach, wanted(), WIDEN, delta)
    const turning = alive && spinning && !drag
    if (turning) angle.turn += SPIN * delta
    draw()
    if (visible && (playing || widening || turning)) frame = requestAnimationFrame(loop)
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

  // --- dragging --------------------------------------------------------------------------------
  let throwing = { x: 0, y: 0 }
  let glideFrame = 0
  const turnBy = (dx: number, dy: number) => {
    angle = {
      turn: angle.turn - dx * DRAG,
      lift: THREE.MathUtils.clamp(angle.lift + dy * DRAG, -10, 80),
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
    // a stool that was taken in the hand stays where it was put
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
    setWood: (name: StoolWood) => {
      wood.setWood(name)
      invalidate()
    },
    setGrain: (strength: number) => {
      wood.setGrain(strength)
      invalidate()
    },
    setBuild: (ratio: number, form: StoolShape) => {
      build(ratio, form)
      invalidate()
    },
    setLook: (look: StoolLook) => {
      drawn = look === 'blueprint'
      stool.setDrawn(drawn)
      weight.setDrawn(drawn)
      ground.visible = !drawn
      contact.object.visible = !drawn
      invalidate()
    },
    setTheme: (theme: StoolTheme) => {
      lines.color.set(STOOL_BLUEPRINTS[theme].ink)
      invalidate()
    },
    setState: (next: StoolState, animated: boolean) => {
      go(next, animated)
      invalidate()
    },
    setSpin: (on: boolean) => {
      spinning = on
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
      clear()
      weight.dispose()
      wood.dispose()
      lines.dispose()
      ground.geometry.dispose()
      ground.material.dispose()
      contact.dispose()
      lighting.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
