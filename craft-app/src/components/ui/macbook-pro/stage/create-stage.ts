import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'

import { buildModel, type Model } from '../geometry/build-model'
import { DIMENSIONS, type Dimensions } from '../geometry/dimensions'
import type {
  MacBookCamera,
  MacBookFilm,
  MacBookFinish,
  MacBookSize,
  MacBookView,
} from '../macbook-pro.types'
import { setDisplayPicture } from './display-material'
import { createLivePicture } from './live-picture'
import { createMaterials } from './materials'
import { createMeasure } from './measure'
import { createFloor } from './floor'
import { filmPath, FILMS } from './films'
import { createMorph, type Pose, poseFrom, SIDES } from './pose'
import { VIEWS } from './views'

const FIELD_OF_VIEW = 26
/** Degrees per dragged pixel, and how much of a throw is left each frame. */
const DRAG = 0.35
const GLIDE = 0.92
/** How fast the measurements fade in and out. Higher is sooner. */
const FADE = 6.4
/** A film whose time moves by more seconds than this at once was sent there: morph to it. */
const JUMP = 0.12
/** Light in the room with the studio off and on: the made-up room, the key and the rim light. */
const ROOM = [0.035, 0.6] as const
const KEY = [0, 1.9] as const
const RIM = [0.22, 2.1] as const
/** How bright the display's own light is, and the colour of it without a picture. */
const GLOW = 3.2
const GLOW_COLOUR = '#a9c8ff'
/** How fast the room follows a new picture, how often it looks at a moving one, in milliseconds, and
 * the mean brightness from which such a picture lights the room fully. */
const GLOW_FADE = 7
const GLOW_EVERY = 200
const GLOW_FULL = 0.12
/** How bright the letters on the keys are when the light under them is on. */
const KEY_LIGHT = 0.4
const MAX_STEP = 1 / 30
const LIFT = [-14, 88] as const
const ZOOM = [0.5, 8] as const
/** Zoom per wheel step, and the most one event counts: a mouse wheel sends far more than a pinch. */
const WHEEL = 0.01
const WHEEL_STEP = 25

type StageOptions = {
  host: HTMLElement
  size: MacBookSize
  finish: MacBookFinish
  view: MacBookView
  onView: (view: MacBookView) => void
  onPlaying: (playing: boolean) => void
  onCamera: (camera: MacBookCamera) => void
}

export type MacBookStage = ReturnType<typeof createStage>

/**
 * The scene behind the notebook: one model in a black room, lit by its own display and, for the
 * views that need it, by a studio light from the front and from behind, with a camera that can be dragged round it or sent to a part. Throws without WebGL.
 */
export function createStage({
  host,
  size,
  finish,
  view,
  onView,
  onPlaying,
  onCamera,
}: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.domElement.className = 'absolute inset-0 size-full'
  host.append(renderer.domElement)

  RectAreaLightUniformsLib.init()
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 20, 8000)

  // a made-up room, only for the highlights on the metal and the glass
  const generator = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = generator.fromScene(room, 0.04)
  room.dispose()
  generator.dispose()
  scene.environment = environment.texture

  const key = new THREE.DirectionalLight('#ffffff', 0)
  key.position.set(-500, 900, 700)
  const rim = new THREE.DirectionalLight('#cfe0ff', 0)
  rim.position.set(600, 500, -800)
  const lights = new THREE.Group()
  lights.add(key, rim)
  scene.add(lights)

  const materials = createMaterials(finish)
  let dimensions: Dimensions = DIMENSIONS[size]
  let model: Model = buildModel(dimensions, materials)
  let measure = createMeasure(dimensions)
  const floor = createFloor()
  scene.add(model.object, measure.object, floor.object)
  /** The light of the display as it is, and as it will be. */
  const glow = { colour: new THREE.Color(GLOW_COLOUR), level: 1 }
  const nextGlow = { colour: new THREE.Color(GLOW_COLOUR), level: 1 }

  // --- where the camera is, and where it is going ------------------------------------------------
  const poseOf = (name: MacBookView) => poseFrom(VIEWS[name], dimensions)
  let current = view
  let pose = poseOf(view)
  /** Where the camera stands when no film runs. */
  let goal = poseOf(view)
  let shown = current === 'size' ? 1 : 0
  let alive = true
  let visible = true
  /** `own`: the stage counts its seconds. If not, someone outside does. */
  let film: { name: MacBookFilm; path: (time: number) => Pose; time: number; own: boolean } | null =
    null
  const morph = createMorph()
  let velocity = morph.still()
  const size2d = { width: 0, height: 0 }
  const target = new THREE.Vector3()

  /** How far the camera is from what it looks at. */
  const distanceAt = (zoom: number) => {
    const half = THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2)
    // the narrower of the two angles decides how far away the whole notebook fits
    const narrow = Math.min(half, Math.atan((Math.tan(half) * size2d.width) / size2d.height))
    const reach = 0.6 * Math.hypot(dimensions.width, dimensions.depth)
    return reach / Math.sin(narrow) / zoom
  }

  const getCamera = (): MacBookCamera => ({
    position: camera.position.toArray(),
    target: [pose.x, pose.y, pose.z],
    turn: THREE.MathUtils.euclideanModulo(pose.turn + 180, 360) - 180,
    lift: pose.lift,
    zoom: pose.zoom,
    lid: pose.lid,
  })
  let told = ''
  const tell = () => {
    const now = getCamera()
    const key = [...now.position, ...now.target, now.lid].map((value) => value.toFixed(2)).join()
    if (key === told) return
    told = key
    onCamera(now)
  }

  const apply = () => {
    const { width, height } = size2d
    if (!width || !height) return
    const aspect = width / height
    const away = distanceAt(pose.zoom)
    const [around, up] = [pose.turn, pose.lift].map(THREE.MathUtils.degToRad)
    camera.aspect = aspect
    camera.position
      .set(Math.sin(around) * Math.cos(up), Math.sin(up), Math.cos(around) * Math.cos(up))
      .multiplyScalar(away)
      .add(target.set(pose.x, pose.y, pose.z))
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    lights.rotation.y = around
    scene.environmentRotation.y = around

    model.lid.rotation.x = -THREE.MathUtils.degToRad(pose.lid)
    // a display that faces the keys is dark, and so is what it would light
    const power =
      THREE.MathUtils.smoothstep(pose.lid, 2, 14) * THREE.MathUtils.clamp(pose.screen, 0, 1)
    materials.keys.emissiveIntensity = KEY_LIGHT * THREE.MathUtils.clamp(pose.keys, 0, 1)
    materials.display.uniforms.uPower.value = power
    model.glow.intensity = power * GLOW * glow.level
    model.glow.color.copy(glow.colour)
    const studio = THREE.MathUtils.clamp(pose.studio, 0, 1)
    scene.environmentIntensity = THREE.MathUtils.lerp(...ROOM, studio)
    key.intensity = THREE.MathUtils.lerp(...KEY, studio)
    rim.intensity = THREE.MathUtils.lerp(...RIM, studio)
    floor.place(dimensions, studio)
    measure.setStrength(shown)
  }

  const draw = () => {
    apply()
    renderer.render(scene, camera)
    tell()
  }

  const aim = () => (film ? film.path(film.time) : goal)
  /** How fast the film itself moves here, per second. */
  const aimVelocity = () => {
    const speed = morph.still()
    if (!film) return speed
    const [now, soon] = [film.path(film.time), film.path(film.time + 0.01)]
    for (const side of SIDES) speed[side] = (soon[side] - now[side]) / 0.01
    return speed
  }
  /** Goes over to the new aim, or is there at once. */
  const morphTo = (animated: boolean) => {
    if (animated && alive) morph.start(pose, velocity, aim(), aimVelocity())
    else {
      morph.stop()
      velocity = morph.still()
      pose = { ...aim() }
    }
  }

  const moveTo = (name: MacBookView, animated: boolean) => {
    current = name
    goal = poseOf(name)
    if (!animated || !alive) shown = name === 'size' ? 1 : 0
    morphTo(animated)
  }

  const endFilm = () => {
    if (!film) return
    film = null
    onPlaying(false)
  }
  const stopFilm = () => {
    if (!film) return
    endFilm()
    moveTo(current, true)
  }
  const startFilm = (name: MacBookFilm, time: number, own: boolean) => {
    current = 'hero'
    onView('hero')
    film = { name, path: filmPath(name, dimensions), time, own }
    onPlaying(true)
  }

  let frame = 0
  let last = 0
  const loop = (time: number) => {
    frame = 0
    const delta = THREE.MathUtils.clamp((time - last) / 1000, 0, MAX_STEP)
    last = time

    if (film?.own) {
      film.time += delta
      if (film.time >= FILMS[film.name].seconds) stopFilm()
    }
    morph.step(delta)
    const next = morph.over(aim())
    if (delta > 0) {
      for (const side of SIDES) velocity[side] = (next[side] - pose[side]) / delta
    }
    pose = next

    let moving = morph.isOpen
    const wanted = current === 'size' ? 1 : 0
    if (Math.abs(wanted - shown) > 0.01) {
      shown = THREE.MathUtils.damp(shown, wanted, FADE, delta)
      moving = true
    } else shown = wanted
    const blending = materials.step(delta)
    // the wallpaper moves for as long as the picture may
    if (alive) materials.display.uniforms.uTime.value += delta
    const follow = alive ? 1 - Math.exp(-GLOW_FADE * delta) : 1
    glow.colour.lerp(nextGlow.colour, follow)
    glow.level += (nextGlow.level - glow.level) * follow

    draw()
    // something in this frame may already have asked for the next one
    if (!frame && visible && (alive || moving || blending || film)) {
      frame = requestAnimationFrame(loop)
    }
  }
  const invalidate = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    size2d.width = contentRect.width
    size2d.height = contentRect.height
    if (!size2d.width || !size2d.height) return
    renderer.setSize(size2d.width, size2d.height, false)
    draw()
  })
  resize.observe(host)
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) invalidate()
  })
  onScreen.observe(host)

  // --- dragging and zooming --------------------------------------------------------------------------------------
  /** Where each finger, or the mouse, is: one turns the notebook, two zoom. */
  const pointers = new Map<number, { x: number; y: number }>()
  let throwing = { x: 0, y: 0 }
  let glideFrame = 0
  const turnBy = (dx: number, dy: number) => {
    // it stays in the hand: whatever was moving ends right here
    if (film || morph.isOpen) goal = { ...pose }
    endFilm()
    morph.stop()
    goal.turn -= dx * DRAG
    goal.lift = THREE.MathUtils.clamp(goal.lift + dy * DRAG, ...LIFT)
    invalidate()
  }
  /** `x` and `y` are the point on the picture that stays where it is, from -1 to 1. */
  const zoomBy = (factor: number, x = 0, y = 0) => {
    if (!size2d.width || !size2d.height) return
    // it zooms from the picture of the film, not from the view behind it
    if (film) goal = { ...pose }
    endFilm()
    const zoom = THREE.MathUtils.clamp(goal.zoom * factor, ...ZOOM)
    const half = Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const shift = half * (distanceAt(goal.zoom) - distanceAt(zoom))
    const offset = new THREE.Vector3((x * shift * size2d.width) / size2d.height, y * shift, 0)
    offset.applyQuaternion(camera.quaternion)
    // what the camera looks at stays on the notebook
    const { width, depth, height } = dimensions
    const { clamp } = THREE.MathUtils
    goal = {
      ...goal,
      zoom,
      x: clamp(goal.x + offset.x, -width / 2, width / 2),
      y: clamp(goal.y + offset.y, 0, depth + height),
      z: clamp(goal.z + offset.z, -depth, depth / 2),
    }
    morphTo(true)
    invalidate()
  }
  const zoomAt = (factor: number, clientX: number, clientY: number) => {
    const box = host.getBoundingClientRect()
    zoomBy(
      factor,
      ((clientX - box.left) / box.width) * 2 - 1,
      1 - ((clientY - box.top) / box.height) * 2,
    )
  }
  const handleWheel = (event: WheelEvent) => {
    // a pinch on a trackpad arrives as a wheel with ctrl; a plain wheel still scrolls the page
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    const step = THREE.MathUtils.clamp(event.deltaY, -WHEEL_STEP, WHEEL_STEP)
    zoomAt(Math.exp(-step * WHEEL), event.clientX, event.clientY)
  }
  const glide = () => {
    if (pointers.size || Math.hypot(throwing.x, throwing.y) < 0.1) return
    throwing = { x: throwing.x * GLIDE, y: throwing.y * GLIDE }
    turnBy(throwing.x, throwing.y)
    glideFrame = requestAnimationFrame(glide)
  }
  const handleDown = (event: PointerEvent) => {
    if (pointers.size === 2 || event.button !== 0) return
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    throwing = { x: 0, y: 0 }
    cancelAnimationFrame(glideFrame)
    host.setPointerCapture(event.pointerId)
  }
  const handleMove = (event: PointerEvent) => {
    const before = pointers.get(event.pointerId)
    if (!before) return
    const now = { x: event.clientX, y: event.clientY }
    pointers.set(event.pointerId, now)
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1]
    if (other) {
      const apart = Math.max(1, Math.hypot(before.x - other.x, before.y - other.y))
      const factor = Math.max(1, Math.hypot(now.x - other.x, now.y - other.y)) / apart
      zoomAt(factor, (now.x + other.x) / 2, (now.y + other.y) / 2)
      throwing = { x: 0, y: 0 }
      return
    }
    throwing = { x: now.x - before.x, y: now.y - before.y }
    turnBy(throwing.x, throwing.y)
  }
  const handleUp = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId)) return
    if (alive && !pointers.size) glide()
  }
  host.addEventListener('pointerdown', handleDown)
  host.addEventListener('pointermove', handleMove)
  host.addEventListener('pointerup', handleUp)
  host.addEventListener('pointercancel', handleUp)
  host.addEventListener('wheel', handleWheel, { passive: false })

  // --- pictures from outside -------------------------------------------------------------------------
  const loader = new THREE.TextureLoader()
  let picture: THREE.Texture | null = null
  let mark: THREE.Texture | null = null
  const showPicture = () => {
    const { width, height } = dimensions.display
    setDisplayPicture(materials.display, picture, width / height)
    // the room takes the colour of what the display shows
    nextGlow.colour.set(GLOW_COLOUR)
    nextGlow.level = 1
    if (picture) averageColour(picture.image as CanvasImageSource, nextGlow.colour)
  }
  const setPicture = (next: THREE.Texture | null) => {
    if (picture !== next) picture?.dispose()
    picture = next
    showPicture()
    invalidate()
  }
  const live = createLivePicture()
  let looked = 0
  /** Counts the wishes for a picture, so that a slow one cannot replace a newer one. */
  let wish = 0
  const showMark = () => {
    model.logo.visible = mark !== null
    if (!mark) return
    const image = mark.image as { width: number; height: number }
    const tall = dimensions.depth * 0.22
    model.logo.scale.set((tall * image.width) / image.height, 1, tall)
    materials.logo.alphaMap = mark
    materials.logo.needsUpdate = true
  }

  return {
    turnBy,
    zoomBy: (factor: number) => zoomBy(factor),
    getCamera,
    reset: () => {
      stopFilm()
      cancelAnimationFrame(glideFrame)
      moveTo(current, true)
      invalidate()
    },
    goTo: (name: MacBookView, animated: boolean) => {
      // the film's own steps come back from outside as the new view: they are not a new wish
      if (film && name === current) return
      endFilm()
      moveTo(name, animated)
      invalidate()
    },
    /** Plays a film once by itself. */
    play: (name: MacBookFilm) => {
      startFilm(name, 0, true)
      morphTo(true)
      invalidate()
    },
    /** Shows one second of a film. Call it every frame to play it from outside. */
    seek: (name: MacBookFilm, seconds: number) => {
      if (film?.name !== name || film.own) {
        startFilm(name, seconds, false)
        morphTo(true)
      } else {
        const isJump = Math.abs(seconds - film.time) > JUMP
        film.time = seconds
        if (isJump) morphTo(true)
      }
      if (visible) invalidate()
    },
    stop: () => {
      stopFilm()
      invalidate()
    },
    setFinish: (name: MacBookFinish, animated: boolean) => {
      materials.setFinish(name, animated && alive)
      invalidate()
    },
    /** Builds the other model in place of this one. The camera keeps its view. */
    setSize: (next: MacBookSize) => {
      endFilm()
      scene.remove(model.object, measure.object)
      model.dispose()
      measure.dispose()
      dimensions = DIMENSIONS[next]
      model = buildModel(dimensions, materials)
      measure = createMeasure(dimensions)
      scene.add(model.object, measure.object)
      showPicture()
      showMark()
      const { turn, lift } = pose
      goal = { ...poseOf(current), turn, lift }
      morphTo(false)
      invalidate()
    },
    setWallpaper: (url: string | undefined) => {
      wish += 1
      if (!url) return setPicture(null)
      const mine = wish
      // the picture before stays until this one is there
      loader.load(
        url,
        (loaded) => {
          if (mine !== wish) return loaded.dispose()
          loaded.colorSpace = THREE.SRGBColorSpace
          loaded.anisotropy = 8
          setPicture(loaded)
        },
        undefined,
        () => mine === wish && setPicture(null),
      )
    },
    /** Shows what is on a canvas right now. Call it right after each time the canvas is drawn. */
    showFrame: (canvas: HTMLCanvasElement) => {
      live.copy(canvas)
      if (picture !== live.texture) {
        wish += 1
        looked = 0
        setPicture(live.texture)
      }
      const now = performance.now()
      if (now - looked > GLOW_EVERY) {
        looked = now
        const bright = averageColour(live.texture.image, nextGlow.colour)
        nextGlow.level = Math.min(1, bright / GLOW_FULL)
      }
      invalidate()
    },
    setLogo: (url: string | undefined) => {
      mark?.dispose()
      mark = null
      showMark()
      invalidate()
      if (!url) return
      loader.load(url, (loaded) => {
        mark = loaded
        showMark()
        invalidate()
      })
    },
    setAnimated: (on: boolean) => {
      alive = on
      if (!on) endFilm()
      invalidate()
    },
    dispose: () => {
      wish += 1
      cancelAnimationFrame(frame)
      cancelAnimationFrame(glideFrame)
      resize.disconnect()
      onScreen.disconnect()
      host.removeEventListener('pointerdown', handleDown)
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerup', handleUp)
      host.removeEventListener('pointercancel', handleUp)
      host.removeEventListener('wheel', handleWheel)
      model.dispose()
      measure.dispose()
      floor.dispose()
      materials.dispose()
      picture?.dispose()
      mark?.dispose()
      key.dispose()
      rim.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

/**
 * Writes the mean colour of a picture into `into`, made a little lighter, as light from it would be.
 * Returns how bright the picture is, from 0 to 1.
 */
function averageColour(image: CanvasImageSource, into: THREE.Color) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 8
  const context = canvas.getContext('2d')
  if (!context) return 1
  context.drawImage(image, 0, 0, 8, 8)
  const { data } = context.getImageData(0, 0, 8, 8)
  const sum = [0, 0, 0]
  for (let i = 0; i < data.length; i += 4) for (const c of [0, 1, 2]) sum[c] += data[i + c]
  const top = Math.max(...sum, 1)
  into.setRGB(sum[0] / top, sum[1] / top, sum[2] / top, THREE.SRGBColorSpace).lerp(WHITE, 0.25)
  return top / (64 * 255)
}
const WHITE = new THREE.Color('#ffffff')
