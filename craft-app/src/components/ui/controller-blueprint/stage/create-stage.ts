import { animate } from 'motion/react'
import * as THREE from 'three'

import { THEME_COLORS } from '../controller-blueprint.constants'
import type {
  BlueprintTheme,
  ModelFinish,
  ModelState,
  ModelView,
  Pose,
} from '../controller-blueprint.types'
import { buildController } from '../geometry/parts'
import { FILM_LENGTH, filmPose, LAMP, LIGHTS_ON, mixPose, VIEW_POSES } from './film'
import { createEdgeMaterial, createMaterials, createStudio, createUniforms } from './materials'
import { knurl, planarUv, pressed, shellBump, shellColor } from './textures'

const FIELD_OF_VIEW = 28
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const
/** Degrees the controller turns per dragged pixel, and how much of a throw is left each frame. */
const DRAG = 0.35
const GLIDE = 0.93
const LAMP_POWER = 5
/** The film was framed for an upright picture; a wide one moves in to stay as close. */
const FILM_ASPECT = 9 / 16

type StageOptions = {
  /** Holds the canvas. */
  host: HTMLElement
  /** The sheet of paper behind the drawing look; it is revealed along with the sweep. */
  paper: HTMLElement
  view: ModelView | Pose
  onState: (state: ModelState) => void
}

export type ControllerStage = ReturnType<typeof createStage>

/**
 * The scene behind `ControllerModel`. It draws a frame only when something has changed.
 * Throws when the browser has no WebGL.
 */
export function createStage({ host, paper, view, onState }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 10, 4000)
  const studio = createStudio(renderer)
  scene.environment = studio.texture

  const uniforms = createUniforms()
  const materials = createMaterials(uniforms)
  const edgeMaterial = createEdgeMaterial(uniforms)
  const disposables: { dispose: () => void }[] = [studio, edgeMaterial, renderer]

  // --- the model -------------------------------------------------------------------------------
  const shells = {
    front: materials.shell.clone(),
    back: materials.shell.clone(),
  }
  const pieces = buildController().map((piece) => {
    const { finish, geometry, part, label } = piece
    let material: THREE.Material =
      finish === 'halo' && geometry.getAttribute('uv').getX(0) === 0
        ? materials.ledHalo
        : materials[finish]
    if (finish === 'shell') {
      planarUv(geometry)
      material = shells[part === 'front-shell' ? 'front' : 'back']
    }
    if (label) {
      const labelled = materials.plastic.clone()
      labelled.onBeforeCompile = materials.plastic.onBeforeCompile
      labelled.bumpMap = pressed(label)
      labelled.userData.follows = 'plastic'
      material = labelled
    }
    const mesh = new THREE.Mesh(geometry, material)
    mesh.renderOrder = finish === 'halo' ? 1 : 0
    const points = piece.edges.flatMap((line) =>
      line.slice(1).flatMap((point, i) => [line[i], point]),
    )
    if (points.length) {
      const lines = new THREE.BufferGeometry().setFromPoints(points)
      mesh.add(new THREE.LineSegments(lines, edgeMaterial))
      disposables.push(lines)
    }
    disposables.push(geometry, material)
    scene.add(mesh)
    return { ...piece, mesh }
  })
  for (const side of ['front', 'back'] as const) {
    shells[side].onBeforeCompile = materials.shell.onBeforeCompile
    shells[side].bumpMap = shellBump(side)
  }
  shells.back.defines = { ...shells.back.defines, GRAINED: '' }
  materials.rubber.bumpMap = knurl()
  const glow = [-29, 29].map((x) => {
    const lamp = new THREE.PointLight('#2a63ff', 0, 60, 1.6)
    lamp.position.set(x, 28, 22)
    scene.add(lamp)
    return lamp
  })

  /** Only lit at the start of the film. */
  const lamp = new THREE.DirectionalLight('#eaf0ff', 0)
  lamp.position.set(-2, 5, 8)
  scene.add(lamp)

  // --- camera ----------------------------------------------------------------------------------
  const poseOf = (next: ModelView | Pose) => (typeof next === 'string' ? VIEW_POSES[next] : next)
  let pose = poseOf(view)
  let frame = 0
  let apart = 0
  let sweep = 0
  const draw = () => {
    frame = 0
    const { target, turn, lift, roll = 0, height, width = 0 } = pose
    const [a, e, r] = [turn, lift, roll].map(THREE.MathUtils.degToRad)
    const tall = Math.max(height, width / camera.aspect) * (1 + apart * 0.7)
    const distance = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const forward = new THREE.Vector3(
      -Math.cos(e) * Math.sin(a),
      -Math.sin(e),
      -Math.cos(e) * Math.cos(a),
    )
    // built by hand, so that it also holds when looking straight down
    const right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a))
    const up = new THREE.Vector3().crossVectors(right, forward)
    camera.position.set(...target).addScaledVector(forward, -distance)
    camera.quaternion
      .setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, forward.clone().negate()))
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), r))
    for (const lamp of glow) lamp.intensity = uniforms.uLight.value * 40
    // in the same frame as the canvas, so that the two edges of the sweep stay together
    paper.style.clipPath = `inset(0 ${(1 - sweep) * 100}% 0 0)`
    renderer.render(scene, camera)
  }
  const invalidate = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const setPose = (next: Pose) => {
    pose = next
    invalidate()
  }

  const setSweep = (value: number) => {
    sweep = value
    uniforms.uSweep.value = value * renderer.domElement.width
    invalidate()
  }
  const setApart = (value: number) => {
    for (const { mesh, apart, inside } of pieces) {
      mesh.position.copy(apart).multiplyScalar(value)
      if (inside) mesh.visible = value > 0.02
    }
    invalidate()
  }
  setApart(0)

  const resize = new ResizeObserver(([{ contentRect }]) => {
    const { width, height } = contentRect
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    setSweep(sweep)
    // straight away, or the canvas would be empty until the next frame
    draw()
  })
  resize.observe(host)

  // --- movement --------------------------------------------------------------------------------
  type Running = { stop: () => void }
  const running: Partial<Record<'camera' | 'sweep' | 'apart', Running>> = {}
  const run = (
    name: keyof typeof running,
    duration: number,
    update: (t: number) => void,
    done?: () => void,
  ) => {
    running[name]?.stop()
    if (duration === 0) {
      update(1)
      done?.()
      return
    }
    running[name] = animate(0, 1, {
      duration,
      ease: EASE_IN_OUT,
      onUpdate: update,
      onComplete: done,
    })
  }

  const moveTo = (to: Pose, duration: number) => {
    const from = pose
    run('camera', duration, (t) => setPose(mixPose(from, to, t)))
  }

  const stopFilm = () => {
    running.camera?.stop()
    uniforms.uLight.value = 1
    lamp.intensity = 0
    invalidate()
  }

  const play = () => {
    running.camera?.stop()
    onState('playing')
    running.camera = animate(0, FILM_LENGTH, {
      duration: FILM_LENGTH,
      ease: 'linear',
      onUpdate: seek,
      onComplete: () => {
        onState('done')
        moveTo({ ...VIEW_POSES.hero }, 1.4)
      },
    })
  }

  /** Shows one moment of the film. */
  const seek = (time: number) => {
    uniforms.uLight.value = THREE.MathUtils.smoothstep(time, LIGHTS_ON.from, LIGHTS_ON.to)
    lamp.intensity =
      LAMP_POWER *
      THREE.MathUtils.smoothstep(time, LAMP.from, LAMP.peak) *
      (1 - THREE.MathUtils.smoothstep(time, LAMP.peak, LAMP.to))
    const pose = filmPose(time)
    setPose({ ...pose, height: pose.height * Math.min(1, (FILM_ASPECT / camera.aspect) ** 0.3) })
  }

  // --- dragging --------------------------------------------------------------------------------
  let drag: { id: number; x: number; y: number } | null = null
  let speed = { x: 0, y: 0 }
  const turnBy = (dx: number, dy: number) => {
    // in a tilted picture a drag still follows the pointer
    const roll = THREE.MathUtils.degToRad(pose.roll ?? 0)
    const across = dx * Math.cos(roll) + dy * Math.sin(roll)
    const down = dy * Math.cos(roll) - dx * Math.sin(roll)
    setPose({
      ...pose,
      turn: pose.turn - across * DRAG,
      lift: THREE.MathUtils.clamp(pose.lift + down * DRAG, -85, 85),
    })
  }
  const glide = () => {
    if (drag || Math.hypot(speed.x, speed.y) < 0.1) return
    speed = { x: speed.x * GLIDE, y: speed.y * GLIDE }
    turnBy(speed.x, speed.y)
    requestAnimationFrame(glide)
  }
  const handleDown = (event: PointerEvent) => {
    if (drag || event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    speed = { x: 0, y: 0 }
    host.setPointerCapture(event.pointerId)
    stopFilm()
    onState('idle')
  }
  const handleMove = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return
    speed = { x: event.clientX - drag.x, y: event.clientY - drag.y }
    drag = { id: drag.id, x: event.clientX, y: event.clientY }
    turnBy(speed.x, speed.y)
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
    play,
    seek,
    goTo: (next: ModelView | Pose, duration: number) => {
      stopFilm()
      onState('idle')
      moveTo(poseOf(next), duration)
    },
    turnBy: (dx: number, dy: number) => {
      stopFilm()
      turnBy(dx, dy)
    },
    setDrawing: (on: boolean, duration: number) => {
      const from = sweep
      run('sweep', duration, (t) => setSweep(from + ((on ? 1 : 0) - from) * t))
    },
    setOpen: (on: boolean, duration: number) => {
      const from = apart
      run('apart', duration, (t) => {
        apart = from + ((on ? 1 : 0) - from) * t
        setApart(apart)
      })
    },
    setFinish: (finish: ModelFinish) => {
      materials.setFinish(finish)
      for (const { mesh } of pieces) {
        const { material } = mesh
        if (material.userData.follows) {
          ;(material as THREE.MeshPhysicalMaterial).color.copy(materials.plastic.color)
        }
      }
      for (const side of ['front', 'back'] as const) {
        shells[side].map?.dispose()
        shells[side].map = shellColor(side, finish)
        shells[side].needsUpdate = true
      }
      invalidate()
    },
    setTheme: (theme: BlueprintTheme) => {
      const { paper: sheet, ink } = THEME_COLORS[theme]
      const read = (into: THREE.Vector3, hex: string) => {
        const value = Number.parseInt(hex.slice(1), 16)
        into.set((value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255)
      }
      read(uniforms.uPaper.value, sheet)
      read(uniforms.uInk.value, ink)
      invalidate()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      Object.values(running).forEach((item) => item.stop())
      drag = { id: -1, x: 0, y: 0 } // ends a glide
      resize.disconnect()
      host.removeEventListener('pointerdown', handleDown)
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerup', handleUp)
      host.removeEventListener('pointercancel', handleUp)
      for (const material of [
        ...Object.values(materials),
        ...Object.values(shells),
        ...pieces.map(({ mesh }) => mesh.material),
      ]) {
        if (!(material instanceof THREE.Material)) continue
        if (material instanceof THREE.MeshPhysicalMaterial) {
          material.map?.dispose()
          material.bumpMap?.dispose()
        }
        material.dispose()
      }
      disposables.forEach((item) => item.dispose())
      renderer.domElement.remove()
    },
  }
}
