import * as THREE from 'three'

import type { BuddyColor, BuddyExpression, BuddySkin } from '@/components/ui/mushroom-buddy'
import {
  createBuddy,
  createLighting,
  createMaterials,
  createRig,
  createUniforms,
} from '@/components/ui/mushroom-buddy/stage'
import type { StoolWood } from '@/components/ui/wooden-stool'
import { createStool, createWood } from '@/components/ui/wooden-stool/stage'

import { SIT_FPS, SIT_STOOL } from '../buddy-sit.constants'
import { SIT_SECONDS, sitting, STAND_SECONDS, standing, standingUp } from '../motion/sit'

const FIELD_OF_VIEW = 20
/** What the picture shows, in units: the buddy is 4.4 tall, jumps, and starts in front of the stool. */
const FRAME = { middle: 2.5, height: 5.9, width: 5.6, ahead: 0.5 } as const
/** From its right, so that it looks to the right and the stool stands on the left, as drawn. */
const START = { turn: -52, lift: 7 } as const
const DRAG = 0.4
const GLIDE = 0.93
const MAX_STEP = 1 / 30
/** A breath before the first move, so that the start is seen. */
const WAIT = 0.7

type StageOptions = {
  host: HTMLElement
  expression: BuddyExpression
  wood: StoolWood
  seated: boolean
  onSettled: (seated: boolean) => void
}

export type SitStage = ReturnType<typeof createStage>

/** The scene behind `BuddySit`: the buddy, the stool, and the clock of what it is doing. */
export function createStage({
  host,
  expression,
  wood: firstWood,
  seated,
  onSettled,
}: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const lighting = createLighting(renderer, scene, { middle: 2, reach: 4.6, shadowSize: 2048 })
  const materials = createMaterials(createUniforms(), renderer.capabilities.getMaxAnisotropy())
  const buddy = createBuddy(materials)
  const rig = createRig(expression)
  scene.add(buddy.root)

  const wood = createWood(firstWood)
  wood.setUnit(SIT_STOOL.radius)
  const lines = new THREE.LineBasicMaterial()
  const stool = createStool(SIT_STOOL, { ...wood, lines })
  // the buddy sits on the front of the seat, so that its legs hang free
  stool.object.position.z = -SIT_STOOL.behind
  scene.add(stool.object)

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.2 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 100)

  // --- what it is doing ------------------------------------------------------------------------
  /** `sit` and `stand` are the ways there; `seconds` runs on after they end, for the resting. */
  let doing: 'sit' | 'stand' = seated ? 'sit' : 'stand'
  let wanted = doing
  // it starts at rest: seated shows the end of sitting down, standing the end of getting off
  let seconds = (seated ? SIT_SECONDS : STAND_SECONDS) + 1
  let reported = true
  let held: number | null = null
  let pace = 1
  let alive = false

  const length = () => (doing === 'sit' ? SIT_SECONDS : STAND_SECONDS)
  const bodyNow = () => {
    if (held !== null) return sitting((held - 1) / SIT_FPS)
    if (!alive) return doing === 'sit' ? sitting(SIT_SECONDS) : standing(0)
    return doing === 'sit' ? sitting(seconds) : standingUp(seconds)
  }
  const advance = (delta: number) => {
    seconds += delta * pace
    if (seconds < length()) return
    if (!reported) {
      reported = true
      onSettled(doing === 'sit')
    }
    // a wish that came in on the way is played once this one has ended
    if (wanted !== doing) {
      doing = wanted
      seconds = 0
      reported = false
    }
  }

  // --- drawing ---------------------------------------------------------------------------------
  const size = { width: 0, height: 0 }
  let angle: { turn: number; lift: number } = { ...START }

  const draw = () => {
    if (!size.width || !size.height) return
    buddy.setPose(rig.pose(alive))
    const aspect = size.width / size.height
    const tall = Math.max(FRAME.height, FRAME.width / aspect)
    const away = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const [turn, lift] = [angle.turn, angle.lift].map(THREE.MathUtils.degToRad)
    camera.aspect = aspect
    camera.position.set(
      Math.sin(turn) * Math.cos(lift) * away,
      FRAME.middle + Math.sin(lift) * away,
      FRAME.ahead + Math.cos(turn) * Math.cos(lift) * away,
    )
    camera.lookAt(0, FRAME.middle, FRAME.ahead)
    camera.updateProjectionMatrix()
    lighting.turn(turn)
    renderer.render(scene, camera)
  }

  let frame = 0
  let visible = true
  let last = 0
  const loop = (time: number) => {
    frame = 0
    // after a pause the browser can hand over a time from before it, and springs explode backwards
    const delta = Math.min(Math.max(time - last, 0) / 1000, MAX_STEP)
    last = time
    if (alive && held === null) advance(delta)
    rig.setAct(bodyNow())
    rig.step(alive ? delta : 0)
    materials.fade(alive ? 1 - Math.exp(-10 * delta) : 1)
    draw()
    if (alive && visible) frame = requestAnimationFrame(loop)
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
  let drag: { id: number; x: number; y: number } | null = null
  let throwing = { x: 0, y: 0 }
  let glideFrame = 0
  const turnBy = (dx: number, dy: number) => {
    angle = {
      turn: angle.turn - dx * DRAG,
      lift: THREE.MathUtils.clamp(angle.lift + dy * DRAG, -10, 70),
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
    /** Sits down or gets off. `first` is the opening: it waits a moment, then plays from standing. */
    setSeated: (next: boolean, first = false) => {
      wanted = next ? 'sit' : 'stand'
      if (first && next && alive) {
        doing = 'sit'
        seconds = -WAIT
        reported = false
      } else if (!alive) {
        doing = wanted
        seconds = length() + 1
      }
      invalidate()
    },
    setFrame: (next: number | null) => {
      held = next
      invalidate()
    },
    setPace: (next: number) => {
      pace = next
    },
    setExpression: (next: BuddyExpression) => {
      rig.setExpression(next)
      invalidate()
    },
    setColors: (hat: BuddyColor, skin: BuddySkin) => {
      materials.setColors(hat, skin, 'auto')
      invalidate()
    },
    setWood: (name: StoolWood) => {
      wood.setWood(name)
      invalidate()
    },
    setAnimated: (on: boolean) => {
      alive = on
      if (!on) {
        doing = wanted
        seconds = length() + 1
        rig.settle()
      }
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
      buddy.dispose()
      materials.dispose()
      stool.dispose()
      wood.dispose()
      lines.dispose()
      ground.geometry.dispose()
      ground.material.dispose()
      lighting.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
