import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import type { Materials, Role } from '../stage/materials'
import { createQuadLines } from './wire'

/*
 * Sizes are in dial widths, roughly: the case is 1 across. X runs to the right, Y up, and Z out
 * of the dial towards whoever reads the time. The origin is the middle of the case.
 */
const CASE = { radius: 0.5, depth: 0.34 }
const FRONT = CASE.depth / 2
/** The bells sit on the case to both sides of the top, tipped outwards. */
const BELL = { tip: 30, reach: 0.6, radius: 0.2, tall: 0.8 }
/** The feet leave the case to both sides of the bottom. */
const FOOT = { tip: 30, reach: 0.58, length: 0.2 }
const HAMMER = { stem: 0.13, head: 0.14 }
/** The time it shows at rest: ten past ten, the way clocks are photographed. */
const TIME = { hour: 10, minute: 10 }
const SIDES = [
  { name: 'R', mirror: 1 },
  { name: 'L', mirror: -1 },
] as const

/** A shape turned on a lathe around the Z axis, from points of [radius, place along Z]. */
const turned = (profile: [number, number][], segments = 56) =>
  new THREE.LatheGeometry(
    profile.map(([radius, along]) => new THREE.Vector2(radius, along)),
    segments,
  ).rotateX(Math.PI / 2)

/** A round bar along Z. */
const pin = (radius: number, length: number) =>
  new THREE.CylinderGeometry(radius, radius, length, 24).rotateX(Math.PI / 2)

/** A point on a circle around the middle, `degrees` away from straight up, clockwise. */
const around = (degrees: number, radius: number) => {
  const angle = THREE.MathUtils.degToRad(degrees)
  return [Math.sin(angle) * radius, Math.cos(angle) * radius] as const
}

export type ClockModel = ReturnType<typeof createClock>
export type ModelLook = 'colour' | 'clay' | 'wire'

/**
 * The clock as named parts, so that clips can move each one: `rig` holds everything, then `case`,
 * `bezel`, `face` (with its marks), `hourHand`, `minuteHand`, `secondHand`, `cap`, `hammer`,
 * `handle`, on the back `key` and `knob`, and per side (`R` or `L`) a `bell` and a `foot`. The
 * left side's two are the right ones mirrored.
 */
export function createClock(materials: Materials) {
  const object = new THREE.Group()
  const rig = new THREE.Group()
  rig.name = 'rig'
  object.add(rig)
  const parts: { mesh: THREE.Mesh; role: Role; lines: THREE.LineSegments }[] = []

  const part = (
    name: string,
    role: Role,
    geometry: THREE.BufferGeometry,
    parent: THREE.Object3D,
  ) => {
    const mesh = new THREE.Mesh(geometry, materials.painted[role])
    mesh.name = name
    mesh.castShadow = true
    const lines = new THREE.LineSegments(createQuadLines(geometry), materials.ink)
    lines.visible = false
    mesh.add(lines)
    parent.add(mesh)
    parts.push({ mesh, role, lines })
    return mesh
  }
  const group = (name: string, parent: THREE.Object3D) => {
    const made = new THREE.Group()
    made.name = name
    parent.add(made)
    return made
  }

  // --- the case and the dial -------------------------------------------------------------------
  const { radius } = CASE
  part(
    'case',
    'shell',
    turned([
      [0, -FRONT],
      [radius - 0.06, -FRONT],
      [radius - 0.012, -FRONT + 0.018],
      [radius, -FRONT + 0.06],
      [radius, FRONT - 0.06],
      [radius - 0.012, FRONT - 0.018],
      [radius - 0.04, FRONT],
      [radius - 0.08, FRONT],
    ]),
    rig,
  )
  part(
    'bezel',
    'trim',
    turned([
      [radius - 0.085, FRONT - 0.01],
      [radius - 0.03, FRONT - 0.01],
      [radius - 0.014, FRONT + 0.008],
      [radius - 0.03, FRONT + 0.026],
      [radius - 0.07, FRONT + 0.026],
      [radius - 0.085, FRONT + 0.012],
    ]),
    rig,
  )
  const face = part('face', 'face', new THREE.CircleGeometry(radius - 0.075, 56), rig)
  face.position.z = FRONT - 0.004
  face.castShadow = false
  for (let hour = 0; hour < 12; hour++) {
    // the quarters are longer, so the dial reads without numbers
    const long = hour % 3 === 0
    const mark = part(
      `mark${hour}`,
      'hand',
      new THREE.BoxGeometry(long ? 0.022 : 0.014, long ? 0.085 : 0.05, 0.006),
      face,
    )
    mark.position.set(...around(hour * 30, long ? 0.345 : 0.36), 0.003)
    mark.rotation.z = -THREE.MathUtils.degToRad(hour * 30)
  }

  // each hand is a group at the middle, so that turning it turns it around the middle
  const hand = (
    name: string,
    role: Role,
    size: [number, number],
    lift: number,
    degrees: number,
  ) => {
    const made = group(name, rig)
    made.position.z = FRONT + lift
    made.rotation.z = -THREE.MathUtils.degToRad(degrees)
    const [width, length] = size
    // a short tail reaches past the middle, as on a real hand
    part(
      `${name}Blade`,
      role,
      new RoundedBoxGeometry(width, length, 0.01, 2, 0.004),
      made,
    ).position.y = length / 2 - length * 0.16
    return made
  }
  hand('hourHand', 'hand', [0.04, 0.25], 0.012, (TIME.hour + TIME.minute / 60) * 30)
  hand('minuteHand', 'hand', [0.028, 0.37], 0.026, TIME.minute * 6)
  hand('secondHand', 'accent', [0.01, 0.42], 0.04, 0)
  part('cap', 'trim', pin(0.03, 0.02), rig).position.z = FRONT + 0.05

  // --- on top --------------------------------------------------------------------------------------
  for (const { name, mirror } of SIDES) {
    const side = group(`side${name}`, rig)
    side.scale.x = mirror

    const bell = group(`bell${name}`, side)
    bell.position.set(...around(BELL.tip, BELL.reach), 0)
    bell.rotation.z = -THREE.MathUtils.degToRad(BELL.tip)
    part(
      `dome${name}`,
      'trim',
      new THREE.SphereGeometry(BELL.radius, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(
        1,
        BELL.tall,
        1,
      ),
      bell,
    )
    // a dome is open underneath: this closes it, so nobody looks through the bell
    part(
      `under${name}`,
      'dark',
      new THREE.CircleGeometry(BELL.radius * 0.985, 32).rotateX(Math.PI / 2),
      bell,
    )
    part(
      `post${name}`,
      'trim',
      new THREE.CylinderGeometry(0.022, 0.022, 0.13, 16),
      bell,
    ).position.y = -0.055
    part(`nut${name}`, 'trim', new THREE.SphereGeometry(0.032, 16, 12), bell).position.y =
      BELL.radius * BELL.tall

    const foot = group(`foot${name}`, side)
    foot.position.set(...around(180 - FOOT.tip, FOOT.reach), 0)
    foot.rotation.z = THREE.MathUtils.degToRad(FOOT.tip)
    part(`leg${name}`, 'trim', new THREE.CapsuleGeometry(0.03, FOOT.length, 4, 14), foot)
    part(`shoe${name}`, 'dark', new THREE.SphereGeometry(0.046, 18, 12), foot).position.y =
      -FOOT.length / 2 - 0.03
  }

  // the hammer swings on the top of the case, between the bells
  const hammer = group('hammer', rig)
  hammer.position.y = radius - 0.01
  part(
    'stem',
    'trim',
    new THREE.CylinderGeometry(0.012, 0.012, HAMMER.stem, 12),
    hammer,
  ).position.y = HAMMER.stem / 2
  part(
    'head',
    'hand',
    new THREE.CylinderGeometry(0.034, 0.034, HAMMER.head, 20).rotateZ(Math.PI / 2),
    hammer,
  ).position.y = HAMMER.stem

  // the handle runs from one bell's top to the other's
  const [topX, topY] = around(BELL.tip, BELL.reach + BELL.radius * BELL.tall)
  const handle = part(
    'handle',
    'trim',
    new THREE.TorusGeometry(topX, 0.02, 10, 44, Math.PI).scale(1, 0.5, 1),
    rig,
  )
  handle.position.y = topY

  // --- on the back -----------------------------------------------------------------------------
  const key = group('key', rig)
  key.position.set(0, -0.06, -FRONT)
  part('keyStem', 'trim', pin(0.018, 0.09), key).position.z = -0.04
  part('keyWings', 'trim', new RoundedBoxGeometry(0.17, 0.075, 0.016, 3, 0.007), key).position.z =
    -0.09
  part('knob', 'trim', pin(0.036, 0.05), rig).position.set(0.2, 0.2, -FRONT - 0.02)

  const box = new THREE.Box3().setFromObject(object)

  return {
    object,
    /** Its size at rest, and how far its lowest point is under the origin. */
    width: box.max.x - box.min.x,
    height: box.max.y - box.min.y,
    bottom: box.min.y,
    /** Painted, plain clay, or the clay with its mesh drawn on. */
    setLook: (look: ModelLook) => {
      for (const { mesh, role, lines } of parts) {
        mesh.material =
          look === 'colour'
            ? materials.painted[role]
            : look === 'clay'
              ? materials.clay
              : materials.paper
        lines.visible = look === 'wire'
      }
    },
    dispose: () => {
      for (const { mesh, lines } of parts) {
        mesh.geometry.dispose()
        lines.geometry.dispose()
      }
    },
  }
}
