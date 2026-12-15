import { Group, Matrix4, MathUtils, Quaternion, Scene, Vector3 } from 'three'

import { GESTURES } from '../geometry/hand-gestures'
import { BONE_COUNT, flattenPose, JOINT_COUNT, solvePose } from '../geometry/hand-rig'
import type { HandGesture, HandMotion, HandSide, HandVariant } from '../particle-hand.types'

import { createCamera, fitJoints, frameHeight, turnTo } from './framing'
import { createHandBody, HALO } from './hand-body'
import type { Show } from './projector'
import { createSprings } from './spring'

export type HandOptions = {
  gesture: HandGesture
  variant: HandVariant
  motion: HandMotion
  side: HandSide
  density: number
  glow: number
  reducedMotion: boolean
}

const GATHER_SECONDS = 1.5
const SPIN_SPEED = (Math.PI * 2) / 10
const FULL_TURN = Math.PI * 2
/** Index first, little finger last, so a gesture rolls through the hand. */
const STIFFNESS = { wrist: 55, thumb: 75, fingers: [110, 92, 76, 62] } as const
const FIRST_THUMB = 2
const FIRST_FINGER = 7

const stiffnessOf = (angle: number) => {
  if (angle < FIRST_THUMB) return STIFFNESS.wrist
  if (angle < FIRST_FINGER) return STIFFNESS.thumb
  return STIFFNESS.fingers[Math.floor((angle - FIRST_FINGER) / 4)]
}

/** A single hand that holds a gesture, and folds into the next one. */
export function createHandShow(start: HandOptions): Show & { set: (next: HandOptions) => void } {
  const scene = new Scene()
  const camera = createCamera()
  const body = createHandBody()
  const pivot = new Group().add(body.group)
  scene.add(pivot)

  let options = start
  let aspect = 1
  let pixels = 1
  let elapsed = 0
  let spin = 0
  let sway = 0
  const pointer = { x: 0, y: 0 }
  const tilt = { x: 0, y: 0 }

  const springs = createSprings(flattenPose(GESTURES[start.gesture].pose), stiffnessOf)
  const breathing = [...springs.values]
  const turn = new Quaternion()
  const center = new Vector3()
  let height = 30
  const target = { turn: new Quaternion(), center: new Vector3(), height: 30 }
  const spareBones = Array.from({ length: BONE_COUNT }, () => new Matrix4())
  const spareJoints = Array.from({ length: JOINT_COUNT }, () => new Vector3())

  const aim = (jump: boolean) => {
    const { pose, view } = GESTURES[options.gesture]
    const angles = flattenPose(pose)
    springs.setTargets(angles, jump)
    target.turn.copy(turnTo(view))
    solvePose(angles, spareBones, spareJoints)
    const spins = options.motion === 'spin' && !options.reducedMotion
    const fit = fitJoints(spareJoints, target.turn, aspect, spins)
    target.center.copy(fit.center)
    target.height = fit.height
    if (!jump) return
    turn.copy(target.turn)
    center.copy(target.center)
    height = target.height
  }

  const set = (next: HandOptions) => {
    options = next
    body.setVariant(next.variant)
    body.setDensity(next.density)
    if (next.reducedMotion) body.shared.gather.value = 1
    show.glow = next.glow * HALO[next.variant]
    aim(next.reducedMotion || elapsed === 0)
  }

  const update = (delta: number) => {
    const { motion, reducedMotion, side } = options
    const alive = motion !== 'still' && !reducedMotion
    const { gather, time, loosen, pixelsPerUnit, viewDistance } = body.shared
    const gathering = gather.value < 1
    elapsed += delta
    gather.value = Math.min(1, gather.value + delta / GATHER_SECONDS)

    const speed = springs.update(delta)
    loosen.value = MathUtils.damp(loosen.value, Math.min(1, speed / 90), 8, delta)
    const fading = body.fade(reducedMotion ? 1 : delta)

    // Turn, position and size follow together, a little slower than the fingers.
    const follow = 1 - Math.exp(-6 * delta)
    turn.slerp(target.turn, follow)
    center.lerp(target.center, follow)
    height += (target.height - height) * follow
    const turning = turn.angleTo(target.turn) > 0.002 || Math.abs(height - target.height) > 0.02

    sway = MathUtils.damp(sway, alive && motion === 'sway' ? 1 : 0, 3, delta)
    const home = Math.round(spin / FULL_TURN) * FULL_TURN
    spin =
      alive && motion === 'spin' ? spin + SPIN_SPEED * delta : MathUtils.damp(spin, home, 4, delta)
    tilt.x = MathUtils.damp(tilt.x, pointer.x, 6, delta)
    tilt.y = MathUtils.damp(tilt.y, pointer.y, 6, delta)
    const tilting = Math.abs(tilt.x - pointer.x) + Math.abs(tilt.y - pointer.y) > 0.002

    if (alive) time.value += delta
    springs.values.forEach((angle, i) => {
      const finger = Math.floor((i - FIRST_FINGER) / 4)
      const bends = i >= FIRST_FINGER && (i - FIRST_FINGER) % 4 < 2
      const breath = bends ? Math.sin(elapsed * 1.1 - finger * 0.55) * 1.8 * sway : 0
      breathing[i] = angle + breath
    })
    body.pose(breathing)

    body.group.quaternion.copy(turn)
    body.group.position.copy(center).negate()
    pivot.scale.x = side === 'left' ? -1 : 1
    pivot.rotation.set(
      tilt.y * 0.2 + Math.sin(elapsed * 0.53) * 0.05 * sway,
      spin + tilt.x * 0.35 + Math.sin(elapsed * 0.7) * 0.2 * sway,
      0,
    )
    viewDistance.value = frameHeight(camera, height)
    pixelsPerUnit.value = pixels / height
    const settling = speed > 0 || sway > 0.002 || Math.abs(spin - home) > 0.002
    return alive || gathering || settling || fading || turning || tilting || loosen.value > 0.002
  }

  const show: Show & { set: typeof set } = {
    scene,
    camera,
    glow: start.glow,
    set,
    update,
    resize(width, nextHeight) {
      pixels = nextHeight
      aspect = width / nextHeight
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      aim(true)
    },
    point(x, y) {
      pointer.x = options.reducedMotion ? 0 : x
      pointer.y = options.reducedMotion ? 0 : y
    },
    dispose: body.dispose,
  }
  return show
}
