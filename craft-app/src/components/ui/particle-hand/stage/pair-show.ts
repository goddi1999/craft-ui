import { Group, MathUtils, Scene } from 'three'

import { PAIR_POSE } from '../geometry/hand-gestures'
import { flattenPose, INDEX_TIP } from '../geometry/hand-rig'
import type { HandVariant } from '../particle-hand.types'

import { createBurst, RING_SECONDS } from './burst'
import { createCamera, frameHeight } from './framing'
import { createHandBody, HALO } from './hand-body'
import type { Show } from './projector'

export type PairOptions = {
  variant: HandVariant
  density: number
  glow: number
  loop: boolean
  reducedMotion: boolean
  onTouch?: () => void
}

/** Seconds. The hands turn and close in, touch, burst into light, and gather again. */
const TOUCH_AT = 4.6
const SCATTER_AT = TOUCH_AT + RING_SECONDS
const SCATTER_SECONDS = 0.7
const LOOP_SECONDS = 7.4
const GATHER_SECONDS = 1.5
const REST_AT = 2.1

const START_GAP = 3.4
const START_TURN = MathUtils.degToRad(-75)
const TOTAL_TURN = MathUtils.degToRad(190)
/** Both hands from arm to arm, and the width of one. */
const LENGTH = 58
const WIDTH = 17

const ANGLES = flattenPose(PAIR_POSE)

/** Two hands reaching for each other, fingertip to fingertip. */
export function createPairShow(start: PairOptions): Show & { set: (next: PairOptions) => void } {
  const scene = new Scene()
  const camera = createCamera()
  const bodies = [createHandBody(), createHandBody()]
  const burst = createBurst()
  const stage = new Group().add(burst.sparks)
  scene.add(stage)

  const hands = bodies.map((body, i) => {
    body.pose(ANGLES)
    // The spin runs through the index fingertip, so the two tips stay face to face.
    body.group.position.copy(body.joints[INDEX_TIP]).negate()
    const spinner = new Group().add(body.group)
    const side = new Group().add(spinner)
    if (i === 1) side.rotation.x = Math.PI
    stage.add(side)
    // They turn against each other, so their fingers pass on opposite sides.
    return { body, spinner, direction: i === 0 ? 1 : -1 }
  })

  let options = start
  let pixels = 1
  let height = LENGTH
  let elapsed = 0

  const gathered = (time: number) => {
    if (time > SCATTER_AT) return 1 - Math.min(1, (time - SCATTER_AT) / SCATTER_SECONDS)
    return Math.min(1, time / GATHER_SECONDS)
  }

  const update = (delta: number) => {
    const { reducedMotion, loop } = options
    const before = elapsed
    const over = !loop && elapsed >= LOOP_SECONDS + REST_AT
    if (!over) elapsed += delta
    // Without a loop the hands come back once, and stay apart.
    const time = reducedMotion ? REST_AT : elapsed % LOOP_SECONDS
    const touched = before % LOOP_SECONDS < TOUCH_AT && time >= TOUCH_AT
    if (touched && !reducedMotion) options.onTouch?.()

    const approach = MathUtils.clamp(time / TOUCH_AT, 0, 1)
    const gap = START_GAP * (1 - MathUtils.smoothstep(approach, 0.1, 1))
    const turn = START_TURN + TOTAL_TURN * (time / TOUCH_AT)
    const gather = reducedMotion ? 1 : gathered(time)

    let fading = false
    for (const { body, spinner, direction } of hands) {
      const { shared } = body
      shared.gather.value = gather
      shared.time.value = elapsed
      shared.pixelsPerUnit.value = pixels / height
      shared.viewDistance.value = frameHeight(camera, height)
      fading = body.fade(reducedMotion ? 1 : delta) || fading
      spinner.rotation.y = turn * direction
      spinner.position.y = -gap / 2
    }
    burst.setAge(reducedMotion ? -1 : time - TOUCH_AT)
    return fading || (!reducedMotion && !over)
  }

  const set = (next: PairOptions) => {
    // Turning the loop back on starts from the beginning.
    if (next.loop && !options.loop) elapsed = 0
    options = next
    show.glow = next.glow * HALO[next.variant]
    for (const { body } of hands) {
      body.setVariant(next.variant)
      body.setDensity(next.density)
    }
  }

  const show: Show & { set: typeof set } = {
    scene,
    camera,
    glow: start.glow,
    set,
    update,
    resize(width, nextHeight) {
      const aspect = width / nextHeight
      const lying = aspect > 1
      pixels = nextHeight
      // The hands lie down on wide canvases and stand up on tall ones.
      stage.rotation.z = lying ? -Math.PI / 2 : 0
      height = lying ? Math.max(LENGTH / aspect, WIDTH) : Math.max(LENGTH, WIDTH / aspect)
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    },
    dispose() {
      bodies.forEach((body) => body.dispose())
      burst.dispose()
    },
  }
  return show
}
