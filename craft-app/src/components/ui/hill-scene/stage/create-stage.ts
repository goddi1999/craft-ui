import * as THREE from 'three'

import { createPaint, HILL_BUILDERS, PROP_BUILDERS } from '../assets'
import type { HillAsset, HillObject } from '../assets'
import { toScene } from '../assets/hills/create-hill'
import { PICTURE } from '../hill-scene.constants'
import type { HillAssetName, HillName, HillPlacement, HillTheme } from '../hill-scene.types'
import { createRenderer } from './create-renderer'
import { createLighting } from './lighting'
import {
  CLOUD_GAP,
  CLOUD_START,
  CLOUD_TIME,
  cloudPose,
  drift,
  HILL_GAP,
  HILL_TIME,
  hillPose,
  sway,
  TREE_AFTER,
  TREE_TIME,
  treePose,
} from './motion'
import { windowFor } from './view-window'

/** Scene units from one layer of hills to the next. */
const SPACING = 190
/** How far behind the ridge a tree stands: just enough for its crown to clear the hill. */
const BEHIND = -44
/** Where clouds are: behind every hill. */
const CLOUDS = -120
/** A tree waits this far under the ground, in its own height. */
const SUNK = 1.25
const MAX_STEP = 1 / 30
/** The idle is so slow that 30 pictures a second look the same as 60, for half the work. */
const IDLE_STEP = 1 / 31
/** How fast the idle fades in and out. */
const CALM = 1.2

type Hill = { made: HillObject; group: THREE.Group; x: number; y: number; delay: number }
type Tree = {
  object: THREE.Object3D
  hill: Hill
  x: number
  y: number
  scale: number
  height: number
  delay: number
}
type Cloud = { object: THREE.Object3D; x: number; y: number; rise: number; delay: number }

export type HillStage = {
  setTheme: (theme: HillTheme, animated: boolean) => void
  setLayout: (layout: readonly HillPlacement[]) => void
  setIdle: (on: boolean) => void
  /** Plays the entrance from the start, or shows the finished scene. */
  enter: (animated: boolean) => void
  dispose: () => void
}

type StageOptions = {
  host: HTMLElement
  theme: HillTheme
  layout: readonly HillPlacement[]
  onEntranceEnd: () => void
}

/** The whole scene. It draws only while something moves and can be seen. Throws without WebGL. */
export function createStage({ host, theme, layout, onEntranceEnd }: StageOptions): HillStage {
  const { renderer, ...canvas } = createRenderer(host)
  const scene = new THREE.Scene()
  const paint = createPaint(theme)
  const lighting = createLighting(scene, paint)
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000)
  camera.position.z = 3000

  // --- what stands where ---------------------------------------------------------------------------
  // each asset is built once, the first time a layout asks for it; more of the same are clones
  const hillsMade = new Map<HillName, HillObject>()
  const propsMade = new Map<HillAssetName, HillAsset>()
  const place = new THREE.Group()
  scene.add(place)
  let hills: Hill[] = []
  let trees: Tree[] = []
  let clouds: Cloud[] = []
  /** Seconds the entrance takes with this layout. */
  let length = 0

  const takeHill = (name: HillName) => {
    const made = hillsMade.get(name) ?? HILL_BUILDERS[name](paint)
    hillsMade.set(name, made)
    return made
  }
  const takeProp = (name: keyof typeof PROP_BUILDERS) => {
    const made = propsMade.get(name) ?? PROP_BUILDERS[name](paint)
    propsMade.set(name, made)
    return { frame: made.frame, object: made.object.clone() }
  }

  const arrange = (next: readonly HillPlacement[]) => {
    place.clear()
    hills = []
    trees = []
    clouds = []
    const byName = new Map<HillName, Hill>()
    const layers = next.flatMap((entry) => ('depth' in entry ? [entry] : []))
    layers.sort((a, b) => a.depth - b.depth)
    layers.forEach(({ asset, depth, x = 0, y = 0 }, order) => {
      const made = takeHill(asset)
      const group = new THREE.Group()
      group.name = asset
      group.position.z = depth * SPACING
      group.add(made.object)
      place.add(group)
      const hill = { made, group, x, y: -y, delay: order * HILL_GAP }
      hills.push(hill)
      byName.set(asset, hill)
    })

    for (const entry of next) {
      if ('depth' in entry) continue
      const [x, y] = toScene([entry.x, entry.y])
      const { scale = 1 } = entry
      if ('on' in entry) {
        const hill = byName.get(entry.on)
        // a tree without its hill has nothing to stand on
        if (!hill) continue
        const { object, frame } = takeProp(entry.asset)
        object.position.set(x, y, entry.behind ? BEHIND * scale : hill.made.depthAt(x, y))
        hill.group.add(object)
        trees.push({
          object,
          hill,
          x,
          y,
          scale,
          height: frame.top * scale,
          // from left to right within one hill
          delay: hill.delay + TREE_AFTER + ((x + PICTURE.width / 2) / PICTURE.width) * 0.22,
        })
      } else {
        const { object } = takeProp(entry.asset)
        object.scale.setScalar(scale)
        object.position.z = CLOUDS
        place.add(object)
        clouds.push({
          object,
          x,
          y,
          rise: entry.rise ?? 0.5,
          delay: CLOUD_START + clouds.length * CLOUD_GAP,
        })
      }
    }
    length = Math.max(
      0,
      ...hills.map(({ delay }) => delay + HILL_TIME),
      ...trees.map(({ delay }) => delay + TREE_TIME),
      ...clouds.map(({ delay }) => delay + CLOUD_TIME),
    )
  }
  arrange(layout)

  // --- the pose of everything at one moment --------------------------------------------------------
  const size = { width: 0, height: 0 }
  /** Seconds into the entrance; past its end everything stands. */
  let time = Infinity
  let breath = 0
  /** How much of the idle shows, 0 to 1. */
  let liveliness = 0

  const pose = () => {
    const view = windowFor(size.width / size.height)
    const top = PICTURE.height / 2 - view.top
    const bottom = top - view.height
    Object.assign(camera, { left: -view.width / 2, right: view.width / 2, top, bottom })
    camera.updateProjectionMatrix()

    for (const { made, group, x, y, delay } of hills) {
      const { risen, height, width } = hillPose(time - delay)
      // it starts just out of sight and grows from the lower edge of the picture
      const away = made.top + y - bottom + 24
      group.scale.set(width, height, 1)
      group.position.x = x
      group.position.y = y + bottom * (1 - height) - away * (1 - risen)
      group.visible = risen > 0
    }
    for (const { object, x, y, scale, height: tall, delay } of trees) {
      const { risen, height, width } = treePose(time - delay)
      object.visible = risen > 0
      object.position.y = y - tall * SUNK * (1 - risen)
      object.scale.set(scale * width, scale * height, scale * width)
      object.rotation.z = sway(breath, x) * liveliness
    }
    // in a tall box the clouds spread over the extra sky and move in from the sides
    const spare = top - PICTURE.height / 2
    const gather = Math.min(1, view.width / PICTURE.width)
    clouds.forEach(({ object, x, y, rise, delay }, index) => {
      const away = cloudPose(time - delay)
      const wander = drift(breath, index)
      const side = x < 0 ? -1 : 1
      const home = x * gather
      object.position.x = home + side * away * (view.width / 2 + 160) + wander.x * liveliness
      object.position.y = y + spare * (spare > 0 ? rise : 0.5) + wander.y * liveliness
      object.visible = time > delay
    })
  }

  // --- drawing -------------------------------------------------------------------------------------
  let idle = false
  let visible = true
  let frame = 0
  let last = 0
  let waited = 0

  const draw = (shadows: boolean) => {
    if (!size.width || !size.height) return
    pose()
    renderer.shadowMap.needsUpdate ||= shadows
    renderer.render(scene, camera)
  }
  const loop = (now: number) => {
    frame = 0
    // after a pause, in a hidden tab for example, it goes on where it stopped
    const delta = THREE.MathUtils.clamp((now - last) / 1000, 0, MAX_STEP)
    last = now
    const entering = time < length
    if (entering) {
      time += delta
      if (time >= length) {
        time = Infinity
        onEntranceEnd()
      }
    }
    const wanted = idle && !entering ? 1 : 0
    const settling = Math.abs(wanted - liveliness) > 0.002
    liveliness = settling ? THREE.MathUtils.damp(liveliness, wanted, CALM, delta) : wanted
    if (liveliness > 0) breath += delta
    const blending = paint.step(delta)

    waited += delta
    if (entering || blending || waited >= IDLE_STEP) {
      draw(entering)
      waited = 0
    }
    if (visible && (entering || settling || blending || liveliness > 0)) {
      frame = requestAnimationFrame(loop)
    }
  }
  /** Draws once more, and goes on for as long as something moves. */
  const wake = () => {
    if (frame || !visible) return
    last = performance.now()
    waited = IDLE_STEP
    frame = requestAnimationFrame(loop)
  }

  const resize = new ResizeObserver(([{ contentRect }]) => {
    size.width = contentRect.width
    size.height = contentRect.height
    if (!size.width || !size.height) return
    canvas.resize(size.width, size.height)
    draw(true)
  })
  resize.observe(host)
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  onScreen.observe(host)

  return {
    setTheme: (next, animated) => {
      paint.setTheme(next, animated)
      wake()
    },
    setLayout: (next) => {
      arrange(next)
      renderer.shadowMap.needsUpdate = true
      wake()
    },
    setIdle: (on) => {
      idle = on
      wake()
    },
    enter: (animated) => {
      time = animated ? 0 : Infinity
      if (animated) liveliness = 0
      renderer.shadowMap.needsUpdate = true
      wake()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      for (const made of [...hillsMade.values(), ...propsMade.values()]) made.dispose()
      place.traverse((child) => {
        // clones of an instanced mesh have a buffer of their own
        if (child instanceof THREE.InstancedMesh) child.dispose()
      })
      lighting.dispose()
      paint.dispose()
      canvas.dispose()
    },
  }
}
