import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

import { EVENING, LOOKS } from '../vision-rooms.constants'
import type { RoomPov, VisionRoom } from '../vision-rooms.types'
import { createRoomState, createSurface, type Grain } from './room-material'
import { createSky } from './sky'

/** Seconds from one room to the other. */
const MORPH = 2.2
/** One piece of furniture needs this share of the change. The pieces follow one after another. */
const LIFT = 0.42
/** The spring of the controller shop: 0.6 s with a little bounce. */
const PULL = (2 * Math.PI) / 0.6
const BOUNCE = 0.12
/** One step of the camera in metres, and how much of it the pointer adds. */
const STEP = { x: 0.9, y: 0.45, zoom: 1.5 }
const POINTER = 0.16
/** What the camera keeps looking at while it steps aside, in metres ahead. */
const FOCUS = 9
/** Half the height of the picture at a distance of one, for a picture of 16 to 9. */
const OPENING = 0.42
const WIDEST = 16 / 9
const MAX_STEP = 1 / 30

/** What the build script writes next to every mesh. */
type PartData = {
  kind: 'shell' | 'blinds' | 'furniture'
  room?: VisionRoom
  grain?: Grain
  glows?: number
  hangs?: boolean
  paint: [string, string]
}

type StageOptions = {
  host: HTMLElement
  src: string
  room: VisionRoom
  pov: Required<RoomPov>
  alive: boolean
}

export type RoomStage = Awaited<ReturnType<typeof createStage>>

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)
const within = (value: number, start: number, end: number) =>
  THREE.MathUtils.clamp((value - start) / (end - start), 0, 1)
const sideOf = (room: VisionRoom) => (room === 'loft' ? 0 : 1)

/**
 * Both rooms at once: the walls bend from one into the other, and the furniture goes down into the
 * floor and comes up out of it. Rejects without WebGL or without the model.
 */
export async function createStage({ host, src, room, pov, ...options }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
  const release = [() => renderer.dispose()]
  const dispose = () => release.forEach((run) => run())
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const model = await loader.loadAsync(src).catch((error) => {
    dispose()
    throw error
  })

  const ratio = Math.min(window.devicePixelRatio, 1.5)
  renderer.setPixelRatio(ratio)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.domElement.className = 'absolute inset-0 size-full'

  const scene = new THREE.Scene()
  const sky = createSky()
  scene.add(sky.object)
  release.push(sky.dispose)
  const state = createRoomState()
  // the mirror picture gets softer with every smaller copy of it
  const mirror = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  })
  state.uMirror.value = mirror.texture
  release.push(() => mirror.dispose())

  // --- the parts ---------------------------------------------------------------------------------
  const walls: THREE.Mesh[] = []
  const lifts: { object: THREE.Group; side: number; travel: number; order: number }[] = []
  let blinds: THREE.Group | null = null
  let floor: THREE.Group | null = null
  for (const node of [...model.scene.children]) {
    const { kind, room: home, grain = 'none', glows, hangs, paint } = node.userData as PartData
    const holder = new THREE.Group()
    holder.add(node)
    scene.add(holder)
    node.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const { attributes } = child.geometry
      child.material.dispose()
      child.material = createSurface({
        state,
        paint,
        grain,
        glows,
        isCloth: kind === 'blinds',
        lights: {
          day: '_day' in attributes,
          evening: '_evening' in attributes,
          lagoon: '_lagoon' in attributes,
        },
      })
      child.frustumCulled = false
      if (child.morphTargetInfluences) walls.push(child)
      release.push(() => {
        child.geometry.dispose()
        child.material.dispose()
      })
    })
    if (kind === 'blinds') blinds = holder
    if (grain === 'floor') floor = holder
    if (kind === 'furniture' && home) {
      const box = new THREE.Box3().setFromObject(holder)
      // lamps on the ceiling go up, everything else goes down
      const travel = hangs ? 0.6 : -box.max.y - 0.05
      lifts.push({ object: holder, side: sideOf(home), travel, order: 0 })
    }
  }
  for (const side of [0, 1]) {
    const own = lifts.filter((lift) => lift.side === side)
    own.forEach((lift, i) => (lift.order = own.length > 1 ? i / (own.length - 1) : 0))
  }

  // --- the change --------------------------------------------------------------------------------
  let alive = options.alive
  /** 0 is the loft, 1 the lagoon. */
  let target = sideOf(room)
  let progress = target
  /** Seconds since the loft was entered. */
  let evening = 0
  let time = 40

  const bend = () => {
    const eased = ease(progress)
    state.uRoom.value = eased
    for (const wall of walls) wall.morphTargetInfluences?.fill(eased)
    for (const { object, side, travel, order } of lifts) {
      // the old furniture has gone before the new one is up
      const away = side === 0 ? progress : 1 - progress
      const start = order * (0.55 - LIFT)
      const down = ease(within(away, start, start + LIFT))
      object.position.y = travel * down
      object.visible = down < 1
    }
    sky.set(LOOKS.loft, LOOKS.lagoon, eased)
    state.uShine.value = THREE.MathUtils.lerp(LOOKS.loft.shine, LOOKS.lagoon.shine, eased)
    state.uBlur.value = THREE.MathUtils.lerp(LOOKS.loft.blur, LOOKS.lagoon.blur, eased)
  }
  const light = () => {
    const [blindsFrom, blindsTo] = EVENING.blinds
    const [lampsFrom, lampsTo] = EVENING.lamps
    const { smootherstep } = THREE.MathUtils
    state.uLamps.value = alive ? smootherstep(evening, lampsFrom, lampsTo) : 1
    if (!blinds) return
    // rolled up again before the walls have moved far
    const down =
      (alive ? smootherstep(evening, blindsFrom, blindsTo) : 1) * (1 - within(progress, 0, 0.35))
    blinds.visible = down > 0.001
    blinds.scale.y = Math.max(down, 0.001)
    blinds.position.y = 2.95 * (1 - down)
  }

  // --- the camera --------------------------------------------------------------------------------
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100)
  const under = camera.clone()
  const AXES = ['x', 'y', 'zoom'] as const
  let goal = { ...pov }
  const place = { ...pov }
  const speed = { x: 0, y: 0, zoom: 0 }
  const pointer = { x: 0, y: 0 }
  const glide = (delta: number) => {
    for (const axis of AXES) {
      const wanted = goal[axis] + (alive && axis !== 'zoom' ? pointer[axis] * POINTER : 0)
      if (alive) {
        const force = (wanted - place[axis]) * PULL ** 2 - speed[axis] * 2 * PULL * (1 - BOUNCE)
        speed[axis] += force * delta
        place[axis] += speed[axis] * delta
      } else {
        place[axis] = wanted
        speed[axis] = 0
      }
    }
  }
  const aimCamera = (width: number, height: number) => {
    const eased = ease(progress)
    const mix = (key: 'eye' | 'horizon') =>
      THREE.MathUtils.lerp(LOOKS.loft[key], LOOKS.lagoon[key], eased)
    // a wide picture loses the top and the bottom, a tall one the sides
    const open = OPENING * Math.min(1, WIDEST / (width / height))
    camera.fov = THREE.MathUtils.radToDeg(Math.atan(open)) * 2
    camera.aspect = width / height
    camera.position.set(place.x * STEP.x, mix('eye') + place.y * STEP.y, -place.zoom * STEP.zoom)
    camera.rotation.y = Math.atan2(place.x * STEP.x, FOCUS) * 0.6
    // shifted like a view camera, so upright lines stay upright
    camera.setViewOffset(width, height, 0, (mix('horizon') * height) / 2, width, height)
    camera.updateMatrixWorld()
  }

  // --- drawing -----------------------------------------------------------------------------------
  const size = { width: 0, height: 0 }
  const flip = new THREE.Matrix4().makeScale(1, -1, 1)
  const draw = () => {
    const { width, height } = size
    if (!width || !height) return
    light()
    sky.setTime(time)
    aimCamera(width, height)

    // the same room, seen from under the floor: that is what the floor mirrors
    under.copy(camera)
    under.matrixAutoUpdate = false
    under.matrixWorldAutoUpdate = false
    under.matrixWorld.multiplyMatrices(flip, camera.matrixWorld)
    under.matrixWorldInverse.copy(under.matrixWorld).invert()
    // the floor is in the way there
    if (floor) floor.visible = false
    renderer.setRenderTarget(mirror)
    renderer.render(scene, under)
    renderer.setRenderTarget(null)
    if (floor) floor.visible = true
    renderer.render(scene, camera)
  }

  let visible = false
  let frame = 0
  let last = 0
  let even = false
  const tick = (now: number) => {
    frame = 0
    const delta = THREE.MathUtils.clamp((now - last) / 1000, 0, MAX_STEP)
    last = now
    time += delta
    glide(delta)
    const isChanging = progress !== target
    if (isChanging) {
      const step = delta / MORPH
      progress =
        target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
      bend()
    }
    // the evening starts anew every time the loft is entered
    if (progress === 0) evening += delta
    else if (progress === 1) evening = 0
    const isGliding = AXES.some((axis) => Math.abs(speed[axis]) > 0.002)
    const isDusk = progress === 0 && evening < EVENING.lamps[1]
    // clouds are slow: every second frame is enough for them
    even = !even
    if (even || isChanging || isGliding || isDusk) draw()
    request()
  }
  const request = () => {
    if (!frame && visible && alive) frame = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!frame) last = performance.now()
    request()
  }

  const handlePointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = 1 - (event.clientY / window.innerHeight) * 2
  }
  window.addEventListener('pointermove', handlePointer, { passive: true })
  const resize = new ResizeObserver(([{ contentRect }]) => {
    size.width = contentRect.width
    size.height = contentRect.height
    if (!size.width || !size.height) return
    renderer.setSize(size.width, size.height, false)
    renderer.getDrawingBufferSize(state.uSize.value)
    mirror.setSize(Math.ceil(size.width / 2), Math.ceil(size.height / 2))
    draw()
  })
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  release.push(
    () => cancelAnimationFrame(frame),
    () => window.removeEventListener('pointermove', handlePointer),
    () => resize.disconnect(),
    () => onScreen.disconnect(),
    () => renderer.domElement.remove(),
  )

  bend()
  host.append(renderer.domElement)
  resize.observe(host)
  onScreen.observe(host)

  /** Without motion everything is where it belongs at once. */
  const settle = () => {
    if (alive) return wake()
    progress = target
    glide(0)
    bend()
    draw()
  }
  return {
    /** Goes to a room. In the middle of a change it turns round where it is. */
    setRoom: (next: VisionRoom) => {
      target = sideOf(next)
      settle()
    },
    setPov: (next: Required<RoomPov>) => {
      goal = { ...next }
      settle()
    },
    setAlive: (next: boolean) => {
      alive = next
      settle()
    },
    dispose,
  }
}
