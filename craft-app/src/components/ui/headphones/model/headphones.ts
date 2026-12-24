import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import type { Materials, Role } from '../stage/materials'
import { createArcSweep } from './sweep'
import { createQuadLines } from './wire'

/*
 * Sizes are in cup widths, roughly: a cup is 0.8 across. X runs from the left ear to the right,
 * Y up, Z to the front. The origin is the middle of the head.
 */
const BAND = { radius: 0.86, y: 0.1, from: -10, to: 190 }
/** The stem leaves the band's end and is the axis the cup swivels on. */
const STEM_X = BAND.radius * Math.cos(THREE.MathUtils.degToRad(BAND.from))
const CUP = { x: 0.66, y: -0.62, tall: 1.1, toeIn: -6, tilt: -4 }
const SIDES = [
  { name: 'R', mirror: 1 },
  { name: 'L', mirror: -1 },
] as const

/** A shape turned on a lathe around the X axis, from points of [radius, place along X]. */
const turned = (profile: [number, number][], segments = 48) =>
  new THREE.LatheGeometry(
    profile.map(([radius, along]) => new THREE.Vector2(radius, along)),
    segments,
  ).rotateZ(-Math.PI / 2)

export type HeadphoneModel = ReturnType<typeof createHeadphones>
export type ModelLook = 'colour' | 'clay' | 'wire'

/**
 * The headphones as named parts, so that clips can move each one: `rig` holds everything, then
 * `band`, `pad` and, per side (`R` or `L`), `housing`, `stem` and a `swivel` with the `arm`,
 * `pivot` and `cup`; the cup holds `shell`, `ring`, `plate`, `dot`, `baffle`, `grille` and
 * `cushion`. The left side is the right one mirrored.
 */
export function createHeadphones(materials: Materials) {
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

  // --- over the head ---------------------------------------------------------------------------
  const [from, to] = [BAND.from, BAND.to].map(THREE.MathUtils.degToRad)
  const crown = (along: number) => Math.sin(along * Math.PI)
  part(
    'band',
    'shell',
    createArcSweep({
      radius: BAND.radius,
      from,
      to,
      thickness: () => 0.032,
      // wide over the head, narrow where it meets the stems
      halfWidth: (along) => THREE.MathUtils.lerp(0.075, 0.15, crown(along) ** 0.8),
      squareness: 3,
      steps: 56,
    }),
    rig,
  ).position.y = BAND.y
  part(
    'pad',
    'cushion',
    createArcSweep({
      radius: BAND.radius - 0.07,
      from: THREE.MathUtils.degToRad(36),
      to: THREE.MathUtils.degToRad(144),
      // a cushion: full in the middle, running out to nothing at both ends
      thickness: (along) => 0.052 * crown(along) ** 0.35,
      halfWidth: (along) => 0.135 * crown(along) ** 0.2,
      squareness: 2.6,
      steps: 36,
    }),
    rig,
  ).position.y = BAND.y

  // --- one ear ---------------------------------------------------------------------------------
  for (const { name, mirror } of SIDES) {
    const side = group(`side${name}`, rig)
    side.scale.x = mirror
    const endY = BAND.y + BAND.radius * Math.sin(from)

    part(
      `housing${name}`,
      'shell',
      new RoundedBoxGeometry(0.078, 0.15, 0.17, 4, 0.03),
      side,
    ).position.set(STEM_X, endY - 0.02, 0)
    part(
      `stem${name}`,
      'metal',
      new RoundedBoxGeometry(0.03, 0.42, 0.06, 3, 0.012),
      side,
    ).position.set(STEM_X, endY - 0.2, 0)

    const swivel = group(`swivel${name}`, side)
    swivel.position.x = STEM_X
    part(
      `arm${name}`,
      'shell',
      new RoundedBoxGeometry(0.06, 0.52, 0.12, 4, 0.028),
      swivel,
    ).position.set(0.012, CUP.y + 0.2, 0)
    part(
      `pivot${name}`,
      'metal',
      new THREE.CylinderGeometry(0.075, 0.075, 0.06, 32).rotateZ(Math.PI / 2),
      swivel,
    ).position.set(-0.035, CUP.y, 0)

    // the cup, around its own middle; +X points away from the head
    const cup = group(`cup${name}`, swivel)
    cup.position.set(CUP.x - STEM_X, CUP.y, 0)
    cup.scale.y = CUP.tall
    cup.rotation.set(0, THREE.MathUtils.degToRad(CUP.toeIn), THREE.MathUtils.degToRad(CUP.tilt))
    part(
      `shell${name}`,
      'shell',
      turned([
        [0.28, -0.12],
        [0.37, -0.12],
        [0.392, -0.108],
        [0.4, -0.085],
        [0.4, 0.03],
        [0.394, 0.07],
        [0.375, 0.1],
        [0.345, 0.115],
        [0.3, 0.12],
      ]),
      cup,
    )
    // the dial around the cup: many fine segments, like a knurled edge
    part(
      `ring${name}`,
      'metal',
      turned(
        [
          [0.398, -0.03],
          [0.409, -0.024],
          [0.409, 0.014],
          [0.398, 0.02],
        ],
        96,
      ),
      cup,
    )
    part(
      `plate${name}`,
      'plate',
      turned([
        [0.305, 0.09],
        [0.305, 0.118],
        [0.295, 0.128],
        [0.15, 0.13],
        [0, 0.13],
      ]),
      cup,
    )
    part(
      `dot${name}`,
      'dark',
      new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12).rotateZ(Math.PI / 2),
      cup,
    ).position.x = 0.131
    part(
      `baffle${name}`,
      'dark',
      new THREE.CircleGeometry(0.3, 40).rotateY(-Math.PI / 2),
      cup,
    ).position.x = -0.119
    part(
      `grille${name}`,
      'mesh',
      new THREE.CircleGeometry(0.2, 40).rotateY(-Math.PI / 2),
      cup,
    ).position.x = -0.128
    part(
      `cushion${name}`,
      'cushion',
      new THREE.TorusGeometry(0.285, 0.105, 14, 44).rotateY(Math.PI / 2).scale(0.8, 1, 1),
      cup,
    ).position.x = -0.17

    if (mirror === 1) {
      // only the right cup has controls, towards the back, and the socket underneath
      for (const degrees of [12, 30]) {
        const angle = THREE.MathUtils.degToRad(degrees)
        part(
          `button${degrees}`,
          'metal',
          new THREE.SphereGeometry(0.024, 14, 10),
          cup,
        ).position.set(-0.03, 0.4 * Math.sin(angle), -0.4 * Math.cos(angle))
      }
      part(
        'socket',
        'dark',
        new RoundedBoxGeometry(0.06, 0.012, 0.024, 2, 0.005),
        cup,
      ).position.set(-0.03, -0.398, 0)
    }
  }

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
