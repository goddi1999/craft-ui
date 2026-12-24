import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import type { Materials, Role } from '../stage/materials'
import { createSuperellipsoid, frontOf } from './superellipsoid'
import { createQuadLines } from './wire'

/*
 * Sizes are in hand widths, roughly: the controller is 1.4 across. It stands upright: X runs from
 * the left hand to the right, Y up to the shoulder buttons, Z out of the face towards the player.
 */
const CORE = { radius: [0.66, 0.34, 0.17], round: 0.62 } as const
const GRIP = {
  radius: [0.2, 0.43, 0.2],
  round: 0.86,
  at: [0.47, -0.32, -0.04],
  /** The grips spread outwards and lean back, the way hands hold them. */
  splay: 17,
  lean: 14,
} as const
/** Where things sit on the face. Left stick and buttons high, pad and right stick low. */
const FACE = {
  stickL: [-0.37, 0.09],
  stickR: [0.17, -0.12],
  pad: [-0.17, -0.12],
  buttons: [0.37, 0.09],
  /** How far each of the four buttons is from their middle. */
  spread: 0.088,
  menu: [0.1, 0.11],
  home: [0, 0.18],
} as const
const SIDES = [
  { name: 'R', mirror: 1 },
  { name: 'L', mirror: -1 },
] as const
/** Bottom, right, left, top: the order a thumb learns them in. */
const BUTTONS = [
  ['A', 0, -1],
  ['B', 1, 0],
  ['C', -1, 0],
  ['D', 0, 1],
] as const

/** A shape turned on a lathe around the Z axis, from points of [radius, height over the face]. */
const turned = (profile: [number, number][], segments = 32) =>
  new THREE.LatheGeometry(
    profile.map(([radius, height]) => new THREE.Vector2(radius, height)),
    segments,
  ).rotateX(Math.PI / 2)

const disc = (radius: number, thick: number) =>
  new THREE.CylinderGeometry(radius, radius, thick, 32).rotateX(Math.PI / 2)

export type ControllerModel = ReturnType<typeof createController>
export type ModelLook = 'colour' | 'clay' | 'wire'

/**
 * The controller as named parts, so that clips can move each one: `rig` holds everything, then
 * `core`, `port`, the sticks (`stickL`, `stickR`, each over a `well`), the `pad` in its `dish`,
 * the buttons `buttonA` to `buttonD`, `menuL`, `menuR` and `home`, and per side (`R` or `L`) a
 * `grip`, a `bumper` and a `trigger`. The left side's three are the right ones mirrored.
 */
export function createController(materials: Materials) {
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

  // --- the shell ---------------------------------------------------------------------------------
  part('core', 'shell', createSuperellipsoid(CORE), rig)
  const front = frontOf(CORE.radius, CORE.round)
  /** A place on the face, a little under the surface so that parts sit in it, not on it. */
  const onFace = ([x, y]: readonly [number, number], sink = 0.006) =>
    new THREE.Vector3(x, y, front(x, y) - sink)

  part('port', 'dark', new RoundedBoxGeometry(0.1, 0.03, 0.045, 2, 0.01), rig).position.set(
    0,
    CORE.radius[1] - 0.008,
    0,
  )

  for (const { name, mirror } of SIDES) {
    const side = group(`side${name}`, rig)
    side.scale.x = mirror

    const grip = part(`grip${name}`, 'shell', createSuperellipsoid(GRIP), side)
    grip.position.set(...GRIP.at)
    grip.rotation.set(
      THREE.MathUtils.degToRad(GRIP.lean),
      0,
      THREE.MathUtils.degToRad(GRIP.splay),
      'ZXY',
    )

    const bumper = part(
      `bumper${name}`,
      'trim',
      new RoundedBoxGeometry(0.34, 0.075, 0.13, 4, 0.034),
      side,
    )
    bumper.position.set(0.4, 0.315, 0.0)
    bumper.rotation.z = THREE.MathUtils.degToRad(-13)

    // the trigger hangs from a hinge along its top edge
    const trigger = group(`trigger${name}`, side)
    trigger.position.set(0.41, 0.33, -0.1)
    trigger.rotation.z = THREE.MathUtils.degToRad(-13)
    part(
      `lever${name}`,
      'stick',
      new RoundedBoxGeometry(0.22, 0.17, 0.1, 4, 0.045),
      trigger,
    ).position.set(0, -0.06, -0.03)
  }

  // --- the face ----------------------------------------------------------------------------------
  for (const { name } of SIDES) {
    const place = onFace(FACE[`stick${name}`])
    part(`well${name}`, 'dark', disc(0.105, 0.044), rig).position.copy(place)
    // tilts around its foot, which is in the face
    const stick = group(`stick${name}`, rig)
    stick.position.copy(place)
    part(`stem${name}`, 'dark', disc(0.036, 0.07), stick).position.z = 0.035
    part(
      `cap${name}`,
      'stick',
      turned([
        [0.03, 0.056],
        [0.07, 0.06],
        [0.082, 0.07],
        [0.082, 0.084],
        [0.074, 0.092],
        [0.05, 0.083],
        [0, 0.08],
      ]),
      stick,
    )
  }

  part('dish', 'dark', disc(0.112, 0.044), rig).position.copy(onFace(FACE.pad))
  const pad = group('pad', rig)
  pad.position.copy(onFace(FACE.pad))
  for (const [which, width, height] of [
    ['Across', 0.17, 0.056],
    ['Down', 0.056, 0.17],
  ] as const) {
    part(
      `pad${which}`,
      'stick',
      new RoundedBoxGeometry(width, height, 0.05, 3, 0.016),
      pad,
    ).position.z = 0.012
  }

  for (const [name, x, y] of BUTTONS) {
    part(
      `button${name}`,
      'button',
      turned([
        [0.046, 0],
        [0.046, 0.024],
        [0.039, 0.032],
        [0.02, 0.035],
        [0, 0.035],
      ]),
      rig,
    ).position.copy(
      onFace([FACE.buttons[0] + x * FACE.spread, FACE.buttons[1] + y * FACE.spread], 0),
    )
  }

  for (const { name, mirror } of SIDES) {
    part(
      `menu${name}`,
      'trim',
      new THREE.CapsuleGeometry(0.014, 0.032, 4, 12).rotateZ(Math.PI / 2).scale(1, 1, 0.6),
      rig,
    ).position.copy(onFace([FACE.menu[0] * mirror, FACE.menu[1]], 0))
  }
  part(
    'home',
    'trim',
    turned([
      [0.036, 0],
      [0.036, 0.012],
      [0.03, 0.018],
      [0, 0.02],
    ]),
    rig,
  ).position.copy(onFace(FACE.home, 0))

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
