import * as THREE from 'three'

import type { createParts } from '@/components/ui/model-stage/stage'

import type { Role } from '../stage/materials'
import { createSlantedLathe, type SlantedPoint } from './slanted-lathe'

type AddPart = ReturnType<typeof createParts<Role>>['part']

/*
 * The end of the tube that the gloss comes out of: the threaded neck and the bevelled tip. One
 * unit is 50 mm. Heights count from the foot of the tip, where it sits on the neck.
 */
export const NOZZLE = {
  /** Radius of the tube the neck stands on. */
  tube: 0.16,
  neck: { radius: 0.085, height: 0.15 },
  /** The tip is cut at this angle and has the opening in the cut. */
  slant: 34.2,
  opening: { height: 0.172, radius: 0.04 },
} as const

/** The clear tip from its collar up to the cut, across the cut, and down the nozzle. */
const TIP_OUTLINE: SlantedPoint[] = [
  [0.098, 0, 0],
  [0.104, 0.012, 0],
  [0.1, 0.028, 0],
  [0.083, 0.04, 0],
  [0.077, 0.06, 0.1],
  [0.075, 0.12, 0.7],
  [0.074, 0.155, 0.95],
  [0.068, 0.168, 1],
  [0.058, 0.172, 1],
  [0.046, 0.172, 1],
  [NOZZLE.opening.radius, 0.165, 1],
  [NOZZLE.opening.radius, 0, 0],
]
const BEAD = { radius: 0.078, flat: 0.82, sunk: 0.3 }
/** At rest the bead is no wider than the opening and nearly level: the gloss just fills it. */
export const BEAD_REST = 0.5
const REST_HEIGHT = 0.55

/** A bead as its scale: small it lies level in the opening, and taller is always thinner. */
export const beadScale = (size: number, tall = 0) => {
  const wide = size / Math.sqrt(1 + tall)
  const level = THREE.MathUtils.smoothstep(size, BEAD_REST, BEAD_REST + 0.35)
  const height = size * (1 + tall) * THREE.MathUtils.lerp(REST_HEIGHT, 1, level)
  return new THREE.Vector3(wide, height, wide)
}

/** An outline of radius and height, turned around Y. */
export const turned = (outline: [number, number][], segments = 48) =>
  new THREE.LatheGeometry(
    outline.map(([radius, height]) => new THREE.Vector2(radius, height)),
    segments,
  )

/** The thread on the neck: one ridge that winds up it. */
function createThread(radius: number, from: number, to: number, windings: number) {
  const steps = 72
  const path = new THREE.CatmullRomCurve3(
    Array.from({ length: steps + 1 }, (_, index) => {
      const along = index / steps
      const angle = along * windings * Math.PI * 2
      return new THREE.Vector3(
        radius * Math.cos(angle),
        THREE.MathUtils.lerp(from, to, along),
        radius * Math.sin(angle),
      )
    }),
  )
  return new THREE.TubeGeometry(path, steps * 2, 0.011, 10)
}

/**
 * Adds `neck`, `thread`, `tip`, `gel` and `bead` to a model, with the foot of the tip at height
 * `foot` in `parent`. The tube, its close-up and the tip that draws the smear all use it.
 */
export function addNozzle(part: AddPart, parent: THREE.Object3D, foot: number) {
  const { neck, opening, slant } = NOZZLE
  const place = (mesh: THREE.Mesh, height = 0) => {
    mesh.position.y = foot + height
    return mesh
  }

  place(
    part(
      'neck',
      'tube',
      turned([
        [neck.radius + 0.012, -neck.height - 0.012],
        [neck.radius + 0.012, -neck.height + 0.012],
        [neck.radius, -neck.height + 0.022],
        [neck.radius, 0.002],
      ]),
      parent,
    ),
  )
  place(
    part(
      'thread',
      'tube',
      createThread(neck.radius + 0.004, 0.04 - neck.height, -0.03, 2.5),
      parent,
    ),
  )
  place(part('tip', 'tip', createSlantedLathe(TIP_OUTLINE, slant), parent))
  // the gloss in the channel, up to just under the cut and level with it
  const [gel, top] = [opening.radius - 0.004, opening.height - 0.003]
  const channel = createSlantedLathe(
    [
      [0, -0.05, 0],
      [gel, -0.05, 0],
      [gel, top, 1],
      [0, top, 1],
    ],
    slant,
  )
  place(part('gel', 'gloss', channel, parent))
  // the bead grows out of the opening: its foot stays there whatever its size
  const bead = place(
    part(
      'bead',
      'gloss',
      new THREE.SphereGeometry(BEAD.radius, 32, 20)
        .scale(1, BEAD.flat, 1)
        .translate(0, BEAD.radius * BEAD.flat * (1 - BEAD.sunk), 0),
      parent,
    ),
    opening.height,
  )
  // it sits square on the cut, which faces forwards
  bead.rotation.x = THREE.MathUtils.degToRad(slant)
  bead.scale.copy(beadScale(BEAD_REST))
}
