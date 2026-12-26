import * as THREE from 'three'

import { RETRO_CONTROLLER_ANGLES, RETRO_CONTROLLER_BUTTONS } from '../retro-controller.constants'
import type {
  RetroControllerButton,
  RetroControllerPaint,
  RetroControllerView,
} from '../retro-controller.types'
import { BUTTON, CROSS_TIP, FACE } from '../model/dimensions'
import { createController } from '../model/retro-controller'
import { createDropShadow } from './drop-shadow'
import { createLighting } from './lighting'
import { createMaterials } from './materials'

const FIELD_OF_VIEW = 20
/** Air round the pad, as a share of its size, and room under it for its shadow. */
const MARGIN = 1.1
const SHADOW_ROOM = 0.5
/** How much of the shadow is left when the parts are lifted off. */
const APART_SHADOW = 0.5
/** How fast things arrive. Higher is sooner: a press is feedback, a turn of the camera is a move. */
const PRESS = 34
const PRESS_SHRINK = 0.04
const TURN = 7
const LIFT = 6
const LEAN = 8
/** Degrees the pad leans towards the pointer, sideways and up or down. */
const LEAN_MOST = { x: 5, y: 4 }
const MAX_STEP = 1 / 30
const DONE = 0.002

type Angle = { turn: number; lift: number; wide: number; tall: number }
type Handlers = {
  onPress: (button: RetroControllerButton) => void
  onRelease: (button: RetroControllerButton) => void
}
type StageOptions = Handlers & {
  host: HTMLElement
  paint: RetroControllerPaint
  wordmark: string
  select: string
  start: string
}

export type RetroControllerStage = ReturnType<typeof createStage>

/** The scene behind `RetroController`. It draws only while something moves. Throws without WebGL. */
export function createStage({ host, paint, onPress, onRelease, ...words }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const materials = createMaterials(paint)
  const model = createController(materials, {
    font: getComputedStyle(host).fontFamily,
    ...words,
  })
  const lighting = createLighting(renderer, scene, model.width)
  const shadow = createDropShadow()
  scene.add(model.object, shadow.object)
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.5, 100)

  // --- what moves ------------------------------------------------------------------------------------
  const size = { width: 0, height: 0 }
  let angle: Angle = { ...RETRO_CONTROLLER_ANGLES.front }
  let goal: Angle = angle
  /** 0 whole, 1 with every part lifted off. */
  let spread = 0
  let apart = false
  let alive = false
  let visible = true
  let disposed = false
  const lean = { x: 0, y: 0, toX: 0, toY: 0 }
  /** How far down each button is, 0 to 1, and which ones are held: from outside and by pointer. */
  const down = Object.fromEntries(RETRO_CONTROLLER_BUTTONS.map((name) => [name, 0])) as Record<
    RetroControllerButton,
    number
  >
  let outside: readonly RetroControllerButton[] = []
  let held: { id: number; button: RetroControllerButton } | null = null
  let hot: RetroControllerButton | null = null
  let focused: RetroControllerButton | null = null
  const wanted = (button: RetroControllerButton) =>
    held?.button === button || outside.includes(button) ? 1 : 0

  const materialOf = (button: RetroControllerButton | null) => {
    if (!button) return null
    return button in model.keys
      ? model.keys[button as keyof typeof model.keys].material
      : model.cross.material
  }

  /** Puts every part where the numbers above say. */
  const pose = () => {
    for (const part of model.parts) part.object.position.z = part.z + part.lift * spread
    for (const [name, key] of Object.entries(model.keys)) {
      const share = down[name as keyof typeof model.keys]
      key.object.position.z -= share * key.travel
      // seen straight on, depth hardly shows: a pressed button also gets a little smaller
      key.object.scale.setScalar(1 - share * PRESS_SHRINK)
    }
    const tip = THREE.MathUtils.degToRad(CROSS_TIP)
    const cross = model.cross.object
    cross.rotation.x = (down.down - down.up) * tip
    cross.rotation.y = (down.right - down.left) * tip
    cross.position.z -= Math.max(down.up, down.down, down.left, down.right) * model.cross.travel
    model.object.rotation.set(
      THREE.MathUtils.degToRad(-lean.y * LEAN_MOST.y),
      THREE.MathUtils.degToRad(lean.x * LEAN_MOST.x),
      0,
    )
    shadow.setStrength(THREE.MathUtils.lerp(1, APART_SHADOW, spread))
  }

  const aim = () => {
    const aspect = size.width / size.height
    const width = model.width * MARGIN * angle.wide
    const height = (model.height + SHADOW_ROOM) * MARGIN * angle.tall
    const tall = Math.max(height, width / aspect)
    const away = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const [around, under] = [angle.turn, angle.lift].map(THREE.MathUtils.degToRad)
    // the shadow falls downwards: the middle of the picture lies a little under the pad's
    const middle = new THREE.Vector3(0, -SHADOW_ROOM / 3, FACE / 2 + spread * 0.7)
    camera.aspect = aspect
    camera.position.set(
      middle.x + Math.sin(around) * Math.cos(under) * away,
      middle.y - Math.sin(under) * away,
      middle.z + Math.cos(around) * Math.cos(under) * away,
    )
    camera.lookAt(middle)
    camera.updateProjectionMatrix()
  }

  const draw = () => {
    if (!size.width || !size.height) return
    pose()
    aim()
    renderer.render(scene, camera)
  }

  /** Moves a number towards its goal. Without motion it is there at once. */
  const approach = (from: number, to: number, speed: number, delta: number) => {
    if (!alive || Math.abs(to - from) < DONE) return to
    return THREE.MathUtils.damp(from, to, speed, delta)
  }

  let frame = 0
  let last = 0
  const loop = (time: number) => {
    frame = 0
    const delta = THREE.MathUtils.clamp((time - last) / 1000, 0, MAX_STEP)
    last = time

    let moving = false
    for (const name of RETRO_CONTROLLER_BUTTONS) {
      down[name] = approach(down[name], wanted(name), PRESS, delta)
      moving ||= down[name] !== wanted(name)
    }
    spread = approach(spread, apart ? 1 : 0, LIFT, delta)
    angle = {
      turn: approach(angle.turn, goal.turn, TURN, delta),
      lift: approach(angle.lift, goal.lift, TURN, delta),
      wide: approach(angle.wide, goal.wide, TURN, delta),
      tall: approach(angle.tall, goal.tall, TURN, delta),
    }
    lean.x = approach(lean.x, alive ? lean.toX : 0, LEAN, delta)
    lean.y = approach(lean.y, alive ? lean.toY : 0, LEAN, delta)
    moving ||=
      spread !== (apart ? 1 : 0) ||
      angle.turn !== goal.turn ||
      angle.lift !== goal.lift ||
      angle.tall !== goal.tall ||
      lean.x !== lean.toX ||
      lean.y !== lean.toY
    const blending = materials.step(delta)

    draw()
    if (visible && alive && (moving || blending)) frame = requestAnimationFrame(loop)
  }
  const invalidate = () => {
    if (frame || disposed) return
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
  // the words are drawn with the page's font, which may arrive after the first picture
  void document.fonts.ready.then(() => {
    if (disposed) return
    model.redraw()
    invalidate()
  })

  // --- pointer ---------------------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const local = new THREE.Vector3()

  /** The button under the pointer, if any. Also notes where the pointer is, for the lean. */
  const pick = (event: PointerEvent): RetroControllerButton | null => {
    const rect = host.getBoundingClientRect()
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
    raycaster.setFromCamera(pointer, camera)
    const [hit] = raycaster.intersectObjects(model.targets, false)
    if (!hit) return null
    if (!hit.object.userData.cross) return hit.object.userData.button
    // the cross is one piece: which way is pressed depends on where it is touched
    model.cross.object.worldToLocal(local.copy(hit.point))
    if (Math.abs(local.x) > Math.abs(local.y)) return local.x > 0 ? 'right' : 'left'
    return local.y > 0 ? 'up' : 'down'
  }
  const glow = () => {
    materials.setGlow(materialOf(held?.button ?? hot ?? focused))
    host.style.cursor = hot || held ? 'pointer' : ''
  }
  const release = () => {
    if (!held) return
    const { button } = held
    held = null
    onRelease(button)
    glow()
    invalidate()
  }

  const handleMove = (event: PointerEvent) => {
    const under = pick(event)
    if (event.pointerType !== 'touch') {
      lean.toX = pointer.x
      lean.toY = pointer.y
    }
    if (under !== hot) {
      hot = under
      glow()
    }
    invalidate()
  }
  const handleDown = (event: PointerEvent) => {
    if (held || event.button !== 0) return
    const button = pick(event)
    if (!button) return
    held = { id: event.pointerId, button }
    host.setPointerCapture(event.pointerId)
    onPress(button)
    glow()
    invalidate()
  }
  const handleUp = (event: PointerEvent) => {
    if (held?.id === event.pointerId) release()
  }
  const handleLeave = () => {
    hot = null
    lean.toX = 0
    lean.toY = 0
    glow()
    invalidate()
  }
  host.addEventListener('pointermove', handleMove)
  host.addEventListener('pointerdown', handleDown)
  host.addEventListener('pointerup', handleUp)
  host.addEventListener('pointercancel', handleUp)
  host.addEventListener('pointerleave', handleLeave)

  return {
    setPaint: (next: RetroControllerPaint, animated: boolean) => {
      materials.setPaint(next, animated && alive)
      invalidate()
    },
    setView: (next: RetroControllerView, animated: boolean) => {
      goal = RETRO_CONTROLLER_ANGLES[next]
      apart = next === 'apart'
      if (!animated) {
        angle = goal
        spread = apart ? 1 : 0
      }
      invalidate()
    },
    /** Buttons held down from outside. */
    setPressed: (buttons: readonly RetroControllerButton[]) => {
      outside = buttons
      invalidate()
    },
    /** The button the keyboard is on: it lights up like one under the pointer. */
    setFocused: (button: RetroControllerButton | null) => {
      focused = button
      glow()
      invalidate()
    },
    setWords: (next: Parameters<typeof model.setWords>[0]) => {
      model.setWords(next)
      invalidate()
    },
    setAnimated: (on: boolean) => {
      alive = on
      invalidate()
    },
    /** Where a button is in the picture, in CSS pixels from the host's top left. */
    locate: (button: RetroControllerButton) => {
      model.object.updateMatrixWorld()
      const centre = model.object.localToWorld(model.centreOf(button, new THREE.Vector3()))
      const edge = centre.clone().add(new THREE.Vector3(BUTTON.radius, 0, 0))
      const toPixels = (point: THREE.Vector3) => {
        point.project(camera)
        return { x: ((point.x + 1) / 2) * size.width, y: ((1 - point.y) / 2) * size.height }
      }
      const at = toPixels(centre)
      return { ...at, radius: Math.abs(toPixels(edge).x - at.x) }
    },
    dispose: () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerdown', handleDown)
      host.removeEventListener('pointerup', handleUp)
      host.removeEventListener('pointercancel', handleUp)
      host.removeEventListener('pointerleave', handleLeave)
      host.style.cursor = ''
      model.dispose()
      materials.dispose()
      shadow.dispose()
      lighting.dispose()
      renderer.dispose()
      // a page may hold only a few WebGL contexts: give this one back now, not at the next clean-up
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
