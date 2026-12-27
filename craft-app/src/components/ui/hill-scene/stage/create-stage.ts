import * as THREE from 'three'

import { createPaint } from '../assets'
import { PICTURE } from '../hill-scene.constants'
import type {
  HillEasing,
  HillEffect,
  HillEntrance,
  HillLight,
  HillPlacement,
  HillTheme,
} from '../hill-scene.types'
import { CLOUD_DEPTH, createArrangement, landingAt, SHED_SPREAD, type Cloud } from './arrangement'
import { createRenderer } from './create-renderer'
import { createLighting } from './lighting'
import {
  CLOUD_TIME,
  cloudFallTime,
  cloudPose,
  drift,
  hillPose,
  hillShake,
  hillTime,
  impactTime,
  planEffects,
  sway,
  treePose,
  treeShake,
  treeTime,
  type EffectPlan,
} from './motion'
import { windowFor } from './view-window'
import { createWeather } from './weather'

/** A tree waits this far under the ground, in its own height. */
const SUNK = 1.25
/** How far to the side the hills start when they slide in: their ends must not show. */
const SLIDE = 300
const MAX_STEP = 1 / 30
/** The idle is so slow that 30 pictures a second look the same as 60, for half the work. */
const IDLE_STEP = 1 / 31
/** How fast the idle fades in and out. */
const CALM = 1.2
/** Seconds between two clouds that let go. */
const FALL_GAP = 0.11

/** What holds until it is changed. */
export type HillStageState = {
  idle: boolean
  /** For people who asked for less movement: everything is in place at once. */
  still: boolean
  speed: number
  wind: number
  cloudSpeed: number
  foliage: number
  fallenClouds: boolean
  snow: number
  starry: boolean
}
export type EntranceOptions = { kind: HillEntrance; easing: HillEasing; stagger: number }
export type EffectOptions = {
  effects: readonly HillEffect[]
  chained: boolean
  strength: number
  hold: number
}

export type HillStage = {
  setTheme: (theme: HillTheme, night: boolean, animated: boolean) => void
  setLayout: (layout: readonly HillPlacement[]) => void
  setState: (state: HillStageState) => void
  setLight: (light: HillLight) => void
  /** Plays the entrance from the start; null shows the finished scene. */
  enter: (options: EntranceOptions | null) => void
  /** Something happens to the scene, and then it goes back to its state. */
  play: (options: EffectOptions) => void
  dispose: () => void
}

type StageOptions = {
  host: HTMLElement
  theme: HillTheme
  night: boolean
  layout: readonly HillPlacement[]
  onEntranceEnd: () => void
  onEffectsEnd: () => void
}

type Run = { plan: EffectPlan; clock: number; strength: number; reported: boolean }

/** The whole scene. It draws only while something moves and can be seen. Throws without WebGL. */
export function createStage(options: StageOptions): HillStage {
  const { host, onEntranceEnd, onEffectsEnd } = options
  const { renderer, ...canvas } = createRenderer(host)
  const scene = new THREE.Scene()
  const paint = createPaint(options.theme, options.night)
  const lighting = createLighting(scene, paint)
  const weather = createWeather(scene, paint)
  const arrangement = createArrangement(scene, paint)
  const { stock } = arrangement
  arrangement.arrange(options.layout)
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000)
  camera.position.z = 3000

  const size = { width: 0, height: 0 }
  let state: HillStageState | null = null
  let entrance: EntranceOptions = { kind: 'rise', easing: 'spring', stagger: 1 }
  /** Seconds into the entrance; past its end everything stands. */
  let time = Infinity
  /** Seconds the entrance takes with this layout. */
  let length = 0
  let breath = 0
  let weatherTime = 0
  /** How much of the idle shows, 0 to 1. */
  let liveliness = 0
  let run: Run | null = null

  const measure = () => {
    const last = (delays: readonly { delay: number }[], long: number) =>
      delays.map(({ delay }) => delay * entrance.stagger + long)
    length = Math.max(
      0,
      ...last(stock.hills, hillTime(entrance.easing)),
      ...last(stock.trees, treeTime(entrance.easing)),
      ...last(stock.clouds, CLOUD_TIME),
    )
  }

  // --- where a cloud is at home, and where it would come down ----------------------------------------
  const viewNow = () => {
    const { width, height, top: above } = windowFor(size.width / size.height)
    const top = PICTURE.height / 2 - above
    return { width, top, bottom: top - height }
  }
  /** In a tall box the clouds spread over the extra sky and move in from the sides. */
  const homeOf = ({ x, y, rise }: Cloud, view: ReturnType<typeof viewNow>) => {
    const spare = view.top - PICTURE.height / 2
    return {
      x: x * Math.min(1, view.width / PICTURE.width),
      y: y + spare * (spare > 0 ? rise : 0.5),
    }
  }
  const wayDown = (cloud: Cloud, index: number, view: ReturnType<typeof viewNow>) => {
    const home = homeOf(cloud, view)
    const landing = landingAt(stock.hills, home.x, index)
    // it sinks in a little: wool on felt
    const rest = landing.y + cloud.half * 0.5 - cloud.middle
    return { home, rest, depth: landing.z + 30, distance: Math.max(1, home.y - rest) }
  }

  // --- the pose of everything at one moment --------------------------------------------------------
  const pose = () => {
    if (!state) return
    const view = viewNow()
    const { top, bottom } = view
    Object.assign(camera, { left: -view.width / 2, right: view.width / 2, top, bottom })
    camera.updateProjectionMatrix()
    lighting.update()
    const { kind, easing, stagger } = entrance
    const since = (delay: number) => time - delay * stagger
    const quake = run ? run.clock - run.plan.at.shake : -1
    const strength = run?.strength ?? 0

    for (const { made, group, x, y, layer, delay } of stock.hills) {
      const { risen, height, width } = hillPose(since(delay), easing)
      const shake = hillShake(quake, layer)
      const tall = kind === 'grow' ? Math.max(0.001, risen * height) : height
      // it starts just out of sight and grows from the lower edge of the picture
      const away = kind === 'grow' ? 0 : made.top + y - bottom + 24
      const aside = kind === 'slide' ? SLIDE * (layer % 2 ? -1 : 1) : 0
      group.scale.set(width, tall, 1)
      group.position.x = x + aside * (1 - risen) + shake.x * strength
      group.position.y = y + bottom * (1 - tall) - away * (1 - risen) + shake.y * strength
      group.visible = risen > 0
    }

    for (const { object, crown, hill, x, y, scale, height: tall, delay } of stock.trees) {
      const { risen, height, width } = treePose(since(delay), easing)
      const grown = kind === 'grow' ? risen : 1
      const away =
        kind === 'grow' ? 0 : kind === 'drop' ? top - y + 60 - hill.group.position.y : -tall * SUNK
      object.visible = risen > 0
      object.position.y = y + away * (1 - risen)
      object.scale.set(scale * width * grown, scale * height * grown, scale * width * grown)
      object.rotation.z =
        sway(breath, x) * liveliness * state.wind +
        treeShake(quake, hill.layer, x) * strength +
        crown.lean
    }

    stock.clouds.forEach((cloud, index) => {
      const { object, flight, scale, half, middle, delay } = cloud
      const { home, rest, depth } = wayDown(cloud, index, view)
      const away = cloudPose(since(delay))
      const { down, height } = flight.pose
      // on the ground there is no wind to carry it
      const free = liveliness * (1 - Math.min(1, Math.max(0, down)))
      const wander = drift(breath * state!.cloudSpeed, index)
      const side = home.x < 0 ? -1 : 1
      const sails = kind === 'rise' || kind === 'slide'
      const grown = kind === 'grow' ? 1 - away : 1
      object.position.set(
        home.x + (sails ? side * away * (view.width / 2 + 160) : 0) + wander.x * free,
        THREE.MathUtils.lerp(home.y, rest, down) +
          (kind === 'drop' ? away * (top - home.y + half * 2 + 20) : 0) +
          wander.y * free -
          // it squashes onto what it lies on, not around its middle
          (1 - height) * (half - middle),
        Math.abs(down) > 0.0001 ? depth : CLOUD_DEPTH,
      )
      const wide = 1 / Math.sqrt(height)
      object.scale.set(wide, height, wide).multiplyScalar(scale * grown)
      object.visible = since(delay) > 0
    })

    weather.update(weatherTime, view, {
      amount: state.snow,
      wind: state.wind,
      starry: state.starry,
    })
  }

  // --- what moves on its own clock -------------------------------------------------------------------
  /** Moves leaves and clouds towards where they should be. True while one is on its way. */
  const advance = (delta: number) => {
    if (!state) return false
    const { clock, plan } = run ?? { clock: 0, plan: null }
    const during = (start: number) => plan !== null && clock >= start && clock < plan.turn
    const bare = during(plan?.at.shed ?? Infinity)
    for (const { crown } of stock.trees) crown.step(delta, bare ? 0 : state.foliage, state.wind)
    const view = viewNow()
    stock.clouds.forEach((cloud, index) => {
      const falls = during((plan?.at['cloud-fall'] ?? Infinity) + index * FALL_GAP)
      cloud.flight.step(delta, falls || state!.fallenClouds, wayDown(cloud, index, view).distance)
    })
    return (
      stock.trees.some(({ crown }) => crown.moving) ||
      stock.clouds.some(({ flight }) => flight.moving)
    )
  }
  /** Everything where the state wants it, without the way there. */
  const jump = () => {
    if (!state) return
    for (const { crown } of stock.trees) crown.jump(state.foliage)
    for (const { flight } of stock.clouds) flight.jump(state.fallenClouds)
  }
  /** Moves the running effects on. True until they are over. */
  const stepRun = (delta: number) => {
    if (!run) return false
    run.clock += delta
    const { plan, clock } = run
    // leaves and clouds that never return are done when they lie still
    const over = clock >= (plan.turn === Infinity ? plan.done : plan.end)
    if (over && !run.reported) {
      run.reported = true
      if (plan.turn !== Infinity) run = null
      onEffectsEnd()
    }
    return !over
  }

  // --- drawing -------------------------------------------------------------------------------------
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
    if (!state || !size.width || !size.height) return
    // after a pause, in a hidden tab for example, it goes on where it stopped
    const delta = THREE.MathUtils.clamp((now - last) / 1000, 0, MAX_STEP)
    last = now
    const paced = delta * state.speed
    const entering = time < length
    if (entering) {
      time += paced
      if (time >= length) {
        time = Infinity
        onEntranceEnd()
      }
    }
    // effects wait until everything stands
    const running = !entering && stepRun(paced)
    const moving = advance(paced)
    const wanted = state.idle && !entering ? 1 : 0
    const settling = Math.abs(wanted - liveliness) > 0.002
    liveliness = settling ? THREE.MathUtils.damp(liveliness, wanted, CALM, delta) : wanted
    if (liveliness > 0) breath += delta
    const blending = paint.step(delta)
    const snowing = state.snow > 0 && !state.still
    const twinkling = state.starry && paint.night.value > 0 && !state.still
    if (snowing || twinkling) weatherTime += delta

    waited += delta
    const busy = entering || running || moving || blending
    if (busy || snowing || waited >= IDLE_STEP) {
      draw(entering || running)
      waited = 0
    }
    if (visible && (busy || snowing || twinkling || settling || liveliness > 0)) {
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
    wake()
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
    setTheme: (next, night, animated) => {
      paint.setTheme(next, night, animated)
      wake()
    },
    setLayout: (next) => {
      arrangement.arrange(next)
      run = null
      jump()
      measure()
      renderer.shadowMap.needsUpdate = true
      wake()
    },
    setState: (next) => {
      const first = !state
      state = next
      if (first || next.still) jump()
      wake()
    },
    setLight: (light) => {
      lighting.set(light)
      renderer.shadowMap.needsUpdate = true
      wake()
    },
    enter: (next) => {
      if (next) entrance = next
      measure()
      time = next ? 0 : Infinity
      if (next) {
        liveliness = 0
        run = null
        jump()
      }
      renderer.shadowMap.needsUpdate = true
      wake()
    },
    play: ({ effects, chained, strength, hold }) => {
      if (!state || !effects.length || !size.width) return
      if (state.still) {
        // whoever waits for the end must not wait forever
        onEffectsEnd()
        return
      }
      // whatever the last effects left lying about starts from its place again
      jump()
      const view = viewNow()
      const ways = stock.clouds.map((cloud, index) => ({
        distance: wayDown(cloud, index, view).distance,
        start: index * FALL_GAP,
      }))
      const least = (times: number[]) => (times.length ? Math.min(...times) : 0)
      const plan = planEffects({
        effects,
        chained,
        hold,
        impact: least(ways.map(({ distance, start }) => start + impactTime(distance))),
        settled: Math.max(0, ...ways.map(({ distance, start }) => start + cloudFallTime(distance))),
        spread: SHED_SPREAD,
      })
      run = { plan, clock: 0, strength, reported: false }
      wake()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      onScreen.disconnect()
      arrangement.dispose()
      weather.dispose()
      lighting.dispose()
      paint.dispose()
      canvas.dispose()
    },
  }
}
