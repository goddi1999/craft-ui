import * as THREE from 'three'

import { GLASSES_COLORS, HALF_WIDTH, LENS } from '../vr-glasses.constants'
import { frontNormal, frontOutline, HEART, lensOutline, sag, skin } from './shapes'

const EDGE_POINTS = 220
const GLASS_RINGS = 28
const LENS_POINTS = 96
const ARM_POINTS = 28
const ARM_RINGS = 90
const ARM_LENGTH = 1.5

type Step = readonly [size: number, depth: number]

/** From the edge of the glass round to the back: size of the outline, and how deep it lies. */
const FRAME: readonly Step[] = [
  [0.984, 0.002],
  [0.99, -0.006],
  [1.004, -0.004],
  [1.012, 0.012],
  [1.014, 0.05],
  [1.0, 0.1],
  [0.965, 0.13],
  [0.91, 0.138],
]
/** The soft inside, from the back edge down to the bottom behind the lenses. */
const INSIDE: readonly Step[] = [
  [0.915, 0.134],
  [0.89, 0.15],
  [0.86, 0.142],
  [0.835, 0.1],
  [0.81, 0.075],
  [0.5, 0.07],
  [0.001, 0.07],
]
/** The tube around a lens: size of the lens outline, and how far it stands out to the eye. */
const BARREL: readonly Step[] = [
  [1.27, -0.2],
  [1.25, 0.012],
  [1.2, 0.028],
  [1.1, 0.026],
  [1.03, 0.012],
  [1.0, -0.004],
]

const mix = THREE.MathUtils.lerp
const smooth = THREE.MathUtils.smoothstep

/** An arm at `s` from the hinge (0) to the tip (1): its middle, height and thickness. */
function armAt(s: number, side: 1 | -1) {
  const height =
    mix(0.215, 0.185, smooth(s, 0, 0.16)) -
    0.075 * smooth(s, 0.56, 0.66) -
    0.035 * smooth(s, 0.7, 1)
  return {
    middle: new THREE.Vector3(
      side * (0.025 * smooth(s, 0.04, 0.22) - 0.13 * s * s),
      -0.01 * smooth(s, 0.5, 0.66) - 0.3 * Math.max(0, (s - 0.66) / 0.34) ** 1.7,
      -ARM_LENGTH * s,
    ),
    height,
    thickness: mix(0.07, 0.045, smooth(s, 0, 0.3)) + 0.012 * smooth(s, 0.62, 0.8),
  }
}

function armSkin(side: 1 | -1, from: number, to: number, grow = 0) {
  const count = Math.max(4, Math.round(ARM_RINGS * (to - from)))
  const rings: THREE.Vector3[][] = []
  const addRing = (s: number, size: number) => {
    const { middle, height, thickness } = armAt(s, side)
    rings.push(
      Array.from({ length: ARM_POINTS }, (_, index) => {
        const angle = (index / ARM_POINTS) * Math.PI * 2
        // between a circle and a box
        const round = (value: number) => Math.sign(value) * Math.abs(value) ** 0.55
        return new THREE.Vector3(
          middle.x + side * round(Math.cos(angle)) * (thickness / 2 + grow) * size,
          middle.y + round(Math.sin(angle)) * (height / 2 + grow) * size,
          middle.z,
        )
      }),
    )
  }
  addRing(from, 0.001)
  addRing(from, 1)
  for (let ring = 1; ring < count; ring++) addRing(mix(from, to, ring / count), 1)
  // the end is rounded off
  for (const turn of [0.35, 0.7, 0.9, 1]) {
    addRing(to + turn * 0.012, Math.max(0.001, Math.sqrt(1 - turn * turn)))
  }
  return skin(rings)
}

type Materials = {
  visor: THREE.Material
  /** One per lens, the left one first: both light up on their own. */
  lens: THREE.Material
}

/** The glasses at rest, looking along +z. The arms hang on hinges and can lag behind. */
export function buildGlasses({ visor, lens }: Materials) {
  const paint = (color: string, metalness: number, roughness: number) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide })
  const metal = paint(GLASSES_COLORS.metal, 0.75, 0.42)
  const edge = paint(GLASSES_COLORS.edge, 0.95, 0.22)
  const rubber = paint(GLASSES_COLORS.rubber, 0, 0.6)
  const inside = paint(GLASSES_COLORS.inside, 0, 0.85)
  const barrel = paint(GLASSES_COLORS.barrel, 0.1, 0.45)
  const dark = paint(GLASSES_COLORS.dark, 0.2, 0.25)

  const object = new THREE.Group()
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent: THREE.Object3D = object,
  ) => {
    const mesh = new THREE.Mesh(geometry, material)
    parent.add(mesh)
    return mesh
  }

  // --- front ---------------------------------------------------------------------------------------
  const outline = frontOutline(EDGE_POINTS)
  const ring = ([size, depth]: Step) =>
    outline.map((point) => {
      const x = mix(HEART.x, point.x, size)
      const y = mix(HEART.y, point.y, size)
      return new THREE.Vector3(x, y, -sag(x, y) - depth)
    })
  const glass = skin(
    Array.from({ length: GLASS_RINGS }, (_, at) =>
      ring([0.001 + (at / (GLASS_RINGS - 1)) * 0.985, 0]),
    ),
  )
  // the exact normals of the bend: one crooked triangle would show in the reflection
  const { position, normal } = glass.attributes
  for (let at = 0; at < position.count; at++) {
    normal.setXYZ(at, ...frontNormal(position.getX(at), position.getY(at)).toArray())
  }
  // 0 in the middle, 1 at the border: that is where it glows
  const perRing = position.count / GLASS_RINGS
  const border = Float32Array.from(
    { length: position.count },
    (_, at) => Math.floor(at / perRing) / (GLASS_RINGS - 1),
  )
  glass.setAttribute('border', new THREE.BufferAttribute(border, 1))
  add(glass, visor)
  add(skin(FRAME.slice(0, 4).map(ring)), edge)
  add(skin(FRAME.slice(3).map(ring)), metal)
  add(skin(INSIDE.map(ring)), inside)

  // --- behind it -----------------------------------------------------------------------------------
  const lenses = ([1, -1] as const).map((side) => {
    const shape = lensOutline(LENS_POINTS, side)
    const lensRing = ([size, out]: Step) =>
      shape.map((point) => {
        const x = side * LENS.x + point.x * LENS.radius * size
        const y = LENS.y + point.y * LENS.radius * size
        // the foot of the tube follows the bend, or it would come out through the glass
        return new THREE.Vector3(x, y, Math.min(LENS.z - out, -sag(x, y) - 0.05))
      })
    add(skin(BARREL.map(lensRing)), barrel)
    const disc = skin([lensRing([0.001, 0]), lensRing([1, 0])])
    // where a point lies on the lens, seen outwards from the nose
    disc.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(
        [0.001, 1].flatMap((size) => shape.flatMap(({ x, y }) => [x * side * size, y * size])),
        2,
      ),
    )
    const mesh = add(disc, lens)
    // after everything it cuts its hole into
    mesh.renderOrder = 1

    const pad = add(new THREE.SphereGeometry(1, 24, 16), rubber)
    pad.scale.set(0.024, 0.075, 0.038)
    pad.position.set(side * 0.105, -0.15, -0.235)
    pad.rotation.set(0.2, side * 0.5, side * 0.42)
    return mesh
  })

  // --- arms ----------------------------------------------------------------------------------------
  const arms = ([1, -1] as const).map((side) => {
    const hinge = new THREE.Group()
    hinge.position.set(side * (HALF_WIDTH - 0.062), 0.05, -sag(HALF_WIDTH, 0.05) - 0.03)
    object.add(hinge)
    add(armSkin(side, 0, 0.155), metal, hinge)
    add(armSkin(side, 0.158, 0.63), metal, hinge)
    add(armSkin(side, 0.633, 0.985), rubber, hinge)
    add(armSkin(side, 0.15, 0.625, -0.002), dark, hinge)

    /** A small part on the outer side of the arm. */
    const place = (part: THREE.Mesh, s: number, up: number) => {
      const { middle, thickness } = armAt(s, side)
      part.position.set(middle.x + side * (thickness / 2), middle.y + up, middle.z)
    }
    const camera = add(new THREE.CylinderGeometry(0.02, 0.02, 0.008, 32), dark, hinge)
    camera.rotation.z = Math.PI / 2
    place(camera, 0.105, 0.03)
    const switcher = add(new THREE.CapsuleGeometry(0.006, 0.15, 4, 12), dark, hinge)
    switcher.rotation.x = Math.PI / 2
    place(switcher, 0.32, -0.055)
    return hinge
  })

  return {
    object,
    lenses,
    /** Bends both arms against the turn, in radians. */
    setLag: (lag: number) => arms.forEach((arm) => (arm.rotation.y = lag)),
    dispose: () => {
      object.traverse((part) => part instanceof THREE.Mesh && part.geometry.dispose())
      for (const material of [metal, edge, rubber, inside, barrel, dark]) material.dispose()
    },
  }
}
