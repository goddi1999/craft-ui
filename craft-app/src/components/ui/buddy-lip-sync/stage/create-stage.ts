import { animate } from 'motion/react'
import * as THREE from 'three'

import type {
  BuddyColor,
  BuddyExpression,
  BuddyEyeColor,
  BuddySkin,
} from '@/components/ui/mushroom-buddy'
import {
  createHead,
  createLighting,
  createMaterials,
  createRig,
  createUniforms,
} from '@/components/ui/mushroom-buddy/stage'

import { ANGLE_TURNS } from '../buddy-lip-sync.constants'
import type { LipSyncAngle, LipSyncPart, MouthSpot, MouthValues } from '../buddy-lip-sync.types'
import { eyeWith, headWith, mouthOf } from './mouth'

const FIELD_OF_VIEW = 16
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
/** What is seen, in units: the hat is 3.3 wide. Apart, the picture grows. */
const FRAME = { middle: 0.42, height: 3.9, width: 3.9, apart: 2.5, rise: 0.4 } as const
/** The head turns around the neck, below its middle. */
const NECK = -0.88
const MAX_STEP = 1 / 30
/** The camera looks a little down on it. */
const LIFT = 4
/** A jaw that opens past this is an accent: the head leans to the other side. */
const ACCENT = { on: 0.5, off: 0.25 } as const

/**
 * Where each object goes when the head is taken apart. Up and down as well as to the front, so
 * that it reads from the front and from the side.
 */
const APART = {
  hat: [0, 1.75, 0.1],
  eye: [0.42, 0.5, 0.8],
  bill: [0, -0.78, 0.9],
  /** From the bill, which it hangs on. */
  mouth: [0, -0.5, 0.45],
} as const
/** Apart, the mouth is held this far open, or its inside would be a line. */
const APART_JAW = 0.35
/** How far to the front the camera looks when the shapes are apart. */
const APART_FRONT = 0.45

type StageOptions = {
  host: HTMLElement
  expression: BuddyExpression
  angle: LipSyncAngle
  /** The mouth to draw now; asked for once a picture. */
  read: () => MouthValues
  onFrame: (values: MouthValues) => void
  onMouthMove: (spot: MouthSpot) => void
}

export type LipSyncStage = ReturnType<typeof createLipSyncStage>

/**
 * The head of the mushroom buddy with a mouth that is set from outside. Animated and on screen it
 * draws every frame, otherwise only after `invalidate`. Throws when the browser has no WebGL.
 */
export function createLipSyncStage({
  host,
  expression,
  angle,
  read,
  onFrame,
  onMouthMove,
}: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  const scene = new THREE.Scene()
  const lighting = createLighting(renderer, scene, { middle: 0, reach: 3.6 })
  const materials = createMaterials(createUniforms(), renderer.capabilities.getMaxAnisotropy())
  const head = createHead(materials)
  head.object.position.y = -NECK
  const neck = new THREE.Group()
  neck.position.y = NECK
  neck.rotation.order = 'YXZ'
  neck.add(head.object)
  scene.add(neck)
  // a material that is not drawn hides the head and leaves what hangs on it
  const unseen = new THREE.MeshBasicMaterial({ visible: false })

  const rig = createRig(expression)
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 60)

  const size = { width: 0, height: 0 }
  let turn: number = ANGLE_TURNS[angle]
  let apart = 0
  let alive = false
  let intensity = 1
  /** -1 or 1: the side the head leans to, which flips with every accent. */
  let lean = 0
  let accented = false

  const aim = () => {
    const aspect = size.width / size.height
    const height = FRAME.height + apart * FRAME.apart
    const width = FRAME.width + apart * FRAME.apart * 0.8
    const tall = Math.max(height, width / aspect)
    const away = tall / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const [a, e] = [turn, LIFT].map(THREE.MathUtils.degToRad)
    const middle = FRAME.middle + apart * FRAME.rise
    camera.aspect = aspect
    camera.position.set(
      Math.sin(a) * Math.cos(e) * away,
      middle + Math.sin(e) * away,
      Math.cos(a) * Math.cos(e) * away,
    )
    camera.position.z += apart * APART_FRONT
    camera.lookAt(0, middle, apart * APART_FRONT)
    camera.updateProjectionMatrix()
    lighting.turn(a)
  }

  const upright = new THREE.Quaternion()
  const place = () => {
    // the hat sits tilted, and should still go straight up
    upright.copy(head.hat.parent!.quaternion).invert()
    head.hat.position
      .set(...APART.hat)
      .multiplyScalar(apart)
      .applyQuaternion(upright)
    head.bill.position.set(...APART.bill).multiplyScalar(apart)
    head.mouth.position.set(...APART.mouth).multiplyScalar(apart)
    head.eyes.forEach(({ object, side }) =>
      object.position.set(APART.eye[0] * side, APART.eye[1], APART.eye[2]).multiplyScalar(apart),
    )
  }

  const box = new THREE.Box3()
  const point = new THREE.Vector3()
  const toPicture = (x: number, y: number, z: number) => {
    point.set(x, y, z).project(camera)
    return { x: ((point.x + 1) / 2) * size.width, y: ((1 - point.y) / 2) * size.height }
  }
  /** The bill and the mouth on it, as they stand in the picture just drawn. */
  const locate = (): MouthSpot => {
    const { min, max } = box.setFromObject(head.bill)
    const corners = [min.x, max.x].flatMap((x) =>
      [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => toPicture(x, y, z).x)),
    )
    const middle = box.setFromObject(head.mouth).getCenter(point)
    const { y } = toPicture(middle.x, middle.y, middle.z)
    return { left: Math.min(...corners), right: Math.max(...corners), y, ...size }
  }

  const draw = (said: MouthValues) => {
    if (!size.width || !size.height) return
    const values = apart > 0 ? { ...said, jaw: Math.max(said.jaw, APART_JAW * apart) } : said
    const { body, ...face } = rig.pose(alive)
    const rad = THREE.MathUtils.degToRad
    neck.rotation.set(rad(body.headPitch), rad(body.headYaw), rad(-body.headRoll - body.roll))
    neck.position.y = NECK + body.lift
    head.setFace({
      ...face,
      eyes: alive ? [eyeWith(face.eyes[0], values), eyeWith(face.eyes[1], values)] : face.eyes,
      mouth: mouthOf(values, intensity),
    })
    place()
    aim()
    renderer.render(scene, camera)
    onFrame(said)
    onMouthMove(locate())
  }

  let frame = 0
  let visible = true
  let last = 0
  const loop = (time: number) => {
    frame = 0
    const values = read()
    if (alive) {
      // after a pause the browser can hand over a time from before it, and springs explode backwards
      const delta = Math.min(Math.max(time - last, 0) / 1000, MAX_STEP)
      if (!accented && values.jaw > ACCENT.on) {
        accented = true
        lean = lean > 0 ? -1 : 1
      } else if (accented && values.jaw < ACCENT.off) accented = false
      // a mouth at rest lets the head come back to the middle
      const quiet = Object.values(values).every((value) => Math.abs(value) < 0.02)
      rig.step(delta, { body: headWith(values, quiet ? 0 : lean) })
      materials.fade(1 - Math.exp(-10 * delta))
      if (visible) frame = requestAnimationFrame(loop)
    }
    last = time
    draw(values)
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
    // straight away, or the canvas would be empty until the next frame
    draw(read())
  })
  resize.observe(host)
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) invalidate()
  })
  onScreen.observe(host)

  const running: Partial<Record<'turn' | 'apart', { stop: () => void }>> = {}
  const run = (name: keyof typeof running, duration: number, update: (t: number) => void) => {
    running[name]?.stop()
    const onUpdate = (t: number) => {
      update(t)
      invalidate()
    }
    if (duration === 0) onUpdate(1)
    else running[name] = animate(0, 1, { duration, ease: EASE_IN_OUT, onUpdate })
  }

  return {
    invalidate,
    setExpression: (next: BuddyExpression) => {
      rig.setExpression(next)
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
        lean = 0
      }
      invalidate()
    },
    setIntensity: (next: number) => {
      intensity = next
      invalidate()
    },
    setAngle: (next: LipSyncAngle, duration: number) => {
      const from = turn
      run('turn', duration, (t) => {
        turn = from + (ANGLE_TURNS[next] - from) * t
      })
    },
    setApart: (on: boolean, duration: number) => {
      const from = apart
      run('apart', duration, (t) => {
        apart = from + ((on ? 1 : 0) - from) * t
      })
    },
    setParts: (parts: readonly LipSyncPart[]) => {
      const shown = (part: LipSyncPart) => parts.includes(part)
      head.object.material = shown('head') ? materials.body : unseen
      head.object.castShadow = shown('head')
      head.hat.visible = shown('hat')
      head.eyes.forEach(({ object }) => (object.visible = shown('eyes')))
      // the mouth hangs on the bill, so the bill is hidden the way the head is
      head.bill.material = shown('bill') ? materials.bill : unseen
      head.bill.castShadow = shown('bill')
      head.mouth.visible = shown('mouth')
      invalidate()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      Object.values(running).forEach((item) => item.stop())
      resize.disconnect()
      onScreen.disconnect()
      head.dispose()
      materials.dispose()
      unseen.dispose()
      lighting.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
