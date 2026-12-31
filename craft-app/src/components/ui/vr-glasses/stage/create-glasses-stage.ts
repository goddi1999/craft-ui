import * as THREE from 'three'

import { buildGlasses } from '../model/build-glasses'
import {
  clamp,
  mix,
  poseAt,
  type GlassesPose,
  PUT_ON_SECONDS,
  sightAt,
  smooth,
  SPIN_SECONDS,
  turnSpeed,
  windUpTurn,
} from '../put-on.timeline'
import type { Eyes, GlassesStage, Sight } from '../vr-glasses.types'
import { HALF_HEIGHT, HALF_WIDTH, LENS } from '../vr-glasses.constants'
import {
  createLensMaterial,
  createShellMaterial,
  createStudio,
  createVisorMaterial,
} from './materials'

/** Radians per dragged pixel, and how much of a throw is left after a second. */
const DRAG = 0.009
const GLIDE = 0.02
const TILT_LIMIT = 0.7
/** Taking off is the way out, so it is quicker. */
const BACK = 1.5
/** Radians an arm bends per radian a second. */
const LAG = 0.006
/** Middle of the whole glasses, arms included. */
const MIDDLE_Z = -0.45

type StageOptions = {
  host: HTMLElement
  isWorn?: boolean
  isAlive: boolean
  /** `eyes` is there while only the lenses may show what is behind them. */
  onFrame?: (sight: Sight, eyes: Eyes | null) => void
  onSettle?: (isWorn: boolean) => void
}

/**
 * The glasses on a clear canvas. The page behind the canvas is the world: the lenses are holes in
 * the picture. Draws only while it can be seen and something moves. Throws without WebGL.
 */
export function createGlassesStage({
  host,
  isWorn = false,
  isAlive,
  onFrame,
  onSettle,
}: StageOptions): GlassesStage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  const canvas = renderer.domElement
  canvas.className = 'absolute inset-0 size-full'
  host.append(canvas)

  const scene = new THREE.Scene()
  const studio = createStudio(renderer)
  scene.environment = studio.texture
  const camera = new THREE.PerspectiveCamera(40, 1, 0.02, 40)

  const visor = createVisorMaterial()
  const lens = createLensMaterial()
  const glasses = buildGlasses({ visor, lens })
  const pivot = new THREE.Group()
  // turn first, then tilt towards the viewer
  pivot.rotation.order = 'ZXY'
  pivot.add(glasses.object)
  const shell = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), createShellMaterial())
  shell.frustumCulled = false
  shell.renderOrder = 2
  scene.add(pivot, shell)

  // --- state ---------------------------------------------------------------------------------------
  let worn = isWorn
  let alive = isAlive
  let speed = 1
  let time = worn ? PUT_ON_SECONDS : 0
  let settled = true
  /** Seconds into a turn on the spot. */
  let spinning: number | null = null
  let idle = 0
  const turned = { yaw: 0, pitch: 0, speed: 0 }
  let held: number | null = null
  let width = 1
  let height = 1

  const spinAt = (at: number) => windUpTurn(clamp(at / SPIN_SECONDS)) * Math.PI * 2

  /** Where the lenses are on the screen, until the frame has left the view. */
  const eyesOf = (pose: GlassesPose, unit: number): Eyes | null =>
    pose.shell === 0 || pose.radius !== null
      ? null
      : {
          left: width / 2 - pose.gap * unit,
          right: width / 2 + pose.gap * unit,
          top: height / 2 + pose.drop * height,
          radius: ((pose.gap * LENS.radius) / LENS.x) * unit,
        }

  const draw = () => {
    const isGone = time >= PUT_ON_SECONDS
    canvas.style.visibility = isGone ? 'hidden' : ''
    if (isGone) return onFrame?.(sightAt(time), null)

    const pose = poseAt(time)
    // what you did by hand fades as the glasses start to come
    const hand = 1 - smooth(time, 0, 0.9)
    const spin = spinning === null ? 0 : spinAt(spinning)
    pivot.rotation.set(
      pose.pitch + (turned.pitch + 0.025 * Math.sin(idle * 1.1)) * hand,
      pose.yaw + (turned.yaw + 0.05 * Math.sin(idle * 0.7)) * hand + spin,
      pose.roll,
    )
    const lag =
      turnSpeed((at) => poseAt(at).yaw, time) +
      (spinning === null ? 0 : turnSpeed(spinAt, spinning)) +
      turned.speed * hand
    glasses.setLag(clamp(-lag * LAG, -0.12, 0.12))

    // the glasses fit the width; on the face a tall box counts too, or the lenses would stay tiny
    const unit = mix(width, Math.max(width, height * 0.8), pose.pivot)
    const focal = pose.focus * unit
    onFrame?.(sightAt(time), eyesOf(pose, unit))
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 2 / focal))
    camera.aspect = width / height
    camera.updateProjectionMatrix()

    const distance = (LENS.x * focal) / (pose.gap * unit)
    const float = 0.012 * Math.sin(idle * 1.4) * hand
    pivot.position.set(0, ((float - pose.drop) * height * distance) / focal, -distance)
    glasses.object.position.z = -mix(MIDDLE_Z, LENS.z, pose.pivot)

    lens.uniforms.wake.value = pose.wake
    for (const { uniforms } of [visor, lens, shell.material]) uniforms.clock.value = idle
    shell.visible = pose.shell > 0
    pivot.visible = pose.radius === null
    shell.material.uniforms.strength.value = pose.shell
    const scale = pose.gap / LENS.x
    shell.material.uniforms.frame.value.set(HALF_WIDTH * scale, HALF_HEIGHT * scale, pose.shellSize)
    shell.material.uniforms.size.value.set(width / unit, height / unit)
    shell.material.uniforms.lens.value.set(
      pose.gap,
      (pose.drop * height) / unit,
      pose.radius ?? (pose.gap * LENS.radius) / LENS.x,
    )
    renderer.render(scene, camera)
  }

  // --- clock ---------------------------------------------------------------------------------------
  let frame = 0
  let last = 0
  let isSeen = true

  const tick = (now: number) => {
    frame = 0
    // a dropped frame must not skip a pose
    const delta = Math.min((now - last) / 1000, 1 / 20)
    last = now
    const goal = worn ? PUT_ON_SECONDS : 0
    const step = delta * speed * (worn ? 1 : BACK)
    time = worn ? Math.min(goal, time + step) : Math.max(goal, time - step)
    if (spinning !== null) {
      spinning += delta * speed
      if (spinning >= SPIN_SECONDS) spinning = null
    }
    if (held === null) {
      turned.yaw += turned.speed * delta
      turned.speed *= GLIDE ** delta
    }
    idle += delta
    draw()
    if (time === goal && !settled) {
      settled = true
      // on the eyes nobody sees them: they come back the way they were shown first
      if (worn) Object.assign(turned, { yaw: 0, pitch: 0, speed: 0 })
      onSettle?.(worn)
    }
    wake()
  }
  /** Asks for a frame if there is something to draw. */
  const wake = () => {
    const isResting = settled && worn
    if (frame || !isSeen || !alive || isResting) return
    frame = requestAnimationFrame(tick)
  }
  const start = () => {
    if (!frame) last = performance.now()
    wake()
  }

  const resize = new ResizeObserver(() => {
    width = Math.max(1, host.clientWidth)
    height = Math.max(1, host.clientHeight)
    renderer.setSize(width, height, false)
    draw()
  })
  resize.observe(host)
  const sight = new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting
    if (isSeen) start()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  sight.observe(host)

  // --- hand ----------------------------------------------------------------------------------------
  const turnBy = (dx: number, dy: number) => {
    turned.yaw += dx * DRAG
    turned.pitch = clamp(turned.pitch + dy * DRAG, -TILT_LIMIT, TILT_LIMIT)
    if (!alive) draw()
  }
  const listeners = new AbortController()
  const { signal } = listeners
  let grabbed = { x: 0, y: 0, at: 0 }
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (worn || held !== null || event.button !== 0) return
      held = event.pointerId
      host.setPointerCapture(held)
      turned.speed = 0
      grabbed = { x: event.clientX, y: event.clientY, at: event.timeStamp }
    },
    { signal },
  )
  host.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId !== held) return
      const dx = event.clientX - grabbed.x
      const passed = Math.max(1, event.timeStamp - grabbed.at) / 1000
      turnBy(dx, event.pointerType === 'touch' ? 0 : event.clientY - grabbed.y)
      turned.speed = mix(turned.speed, clamp((dx * DRAG) / passed, -14, 14), 0.4)
      grabbed = { x: event.clientX, y: event.clientY, at: event.timeStamp }
    },
    { signal },
  )
  for (const type of ['pointerup', 'pointercancel'] as const) {
    host.addEventListener(
      type,
      (event) => {
        if (event.pointerId !== held) return
        held = null
        // held still before letting go: no throw
        if (event.timeStamp - grabbed.at > 80 || !alive) turned.speed = 0
      },
      { signal },
    )
  }

  return {
    turnBy,
    spin: () => {
      if (!alive || worn || spinning !== null) return
      spinning = 0
      start()
    },
    setWorn: (next) => {
      if (next === worn) return
      worn = next
      settled = false
      if (alive) return start()
      time = worn ? PUT_ON_SECONDS : 0
      settled = true
      draw()
      onSettle?.(worn)
    },
    setSpeed: (next) => {
      speed = next
    },
    setAlive: (next) => {
      alive = next
      if (alive) return start()
      cancelAnimationFrame(frame)
      frame = 0
      spinning = null
      time = worn ? PUT_ON_SECONDS : 0
      draw()
      if (!settled) {
        settled = true
        onSettle?.(worn)
      }
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      listeners.abort()
      resize.disconnect()
      sight.disconnect()
      glasses.dispose()
      shell.geometry.dispose()
      for (const material of [visor, lens, shell.material]) material.dispose()
      studio.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
