import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import type { StoolShape } from '../wooden-stool.types'

/*
 * A wooden stool, built from a few numbers. `classic` has four square legs with rounded edges,
 * joined by a frame of rails; `tripod` has three turned legs on spokes. Both carry a thick round
 * seat that is made of two halves, so that it can break. It stands on y = 0 around the y axis.
 *
 * Besides the shapes, this file knows three ways the parts can lie: at home, pressed down by a
 * weight, and collapsed on the floor. The clips in `motion/` only move between them.
 */

type Profile = readonly (readonly [radius: number, y: number])[]

export type StoolSize = {
  /** From the floor to the top of the seat. */
  height: number
  /** Of the seat. */
  radius: number
  shape?: StoolShape
}

export type StoolMaterials = {
  /** The seat: boards, with the grain running across. */
  plank: THREE.Material
  /** Legs and rails: the grain runs along them. */
  dowel: THREE.Material
  lines: THREE.Material
}

export type Pose = {
  position: THREE.Vector3
  quaternion: THREE.Quaternion
  scale: THREE.Vector3
}

export type StoolPart = {
  name: string
  kind: 'seat' | 'half' | 'leg' | 'rail' | 'knob'
  object: THREE.Group
  /** Where it belongs. The two halves of the seat are measured from the seat, the rest from the floor. */
  home: Pose
  /** Where it waits when the stool is taken apart. */
  apart: THREE.Vector3
  /** Where it lies after the stool has collapsed. */
  broken: Pose
}

const TAU = Math.PI * 2
const UP = new THREE.Vector3(0, 1, 0)
const FRONT = new THREE.Vector3(0, 0, 1)
const rad = THREE.MathUtils.degToRad

/** Shares of the seat's radius, unless they are degrees or shares of a height. */
const SHAPES = {
  classic: {
    legs: 4,
    first: 45,
    splay: 9,
    seat: { thick: 0.3, apron: 0.1, apronRadius: 0.74 },
    leg: { at: 0.58, size: 0.25, foot: 0.25 },
    rail: { height: 0.4, tall: 0.2, deep: 0.15 },
  },
  tripod: {
    legs: 3,
    first: 90,
    splay: 13,
    seat: { thick: 0.27, apron: 0, apronRadius: 0 },
    leg: { at: 0.56, size: 0.27, foot: 0.21 },
    rail: { height: 0.42, tall: 0.14, deep: 0.14 },
  },
} as const

/** How far the parts move away when it is taken apart: shares of the height and of the radius. */
const APART = { seat: 0.34, leg: 0.5 } as const
/** Under a weight the feet slide out by this much of what the seat sinks, and the legs shorten. */
const SLIDE = 0.9
/** How much of the sinking the seat takes up by getting flatter. */
const FLATTEN = 1.3

const pose = (position = new THREE.Vector3(), quaternion = new THREE.Quaternion()): Pose => ({
  position,
  quaternion,
  scale: new THREE.Vector3(1, 1, 1),
})

const place = (object: THREE.Object3D, at: Pose) => {
  object.position.copy(at.position)
  object.quaternion.copy(at.quaternion)
  object.scale.copy(at.scale)
}

/** Turns a part so that its y axis lies along `along` and its z axis as near to `facing` as it can. */
function aim(along: THREE.Vector3, facing: THREE.Vector3) {
  const y = along.clone().normalize()
  const z = facing.clone().addScaledVector(y, -facing.dot(y)).normalize()
  const x = new THREE.Vector3().crossVectors(y, z)
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
}

/** A quarter circle from one side of a corner to the other. */
const corner = (x: number, y: number, round: number, from: number): Profile =>
  [0.25, 0.5, 0.75].map((step) => {
    const angle = from + (step * Math.PI) / 2
    return [x + Math.cos(angle) * round, y + Math.sin(angle) * round] as const
  })

/**
 * A lathe blends the light over every corner of its profile. Two more points close to each corner
 * keep the faces between them flat, so that only the edge itself is soft, like sanded wood.
 */
function sanded(corners: Profile, soft: number): Profile {
  const profile: (readonly [number, number])[] = []
  corners.forEach(([x, y], i) => {
    profile.push([x, y])
    const next = corners[i + 1]
    if (!next) return
    const [dx, dy] = [next[0] - x, next[1] - y]
    const share = Math.min(soft / Math.hypot(dx, dy), 0.3)
    profile.push([x + dx * share, y + dy * share], [next[0] - dx * share, next[1] - dy * share])
  })
  return profile
}

/** The lines of a turned shape: a ring at every point of the profile, and `ribs` lines along it. */
function sketch(profile: Profile, ribs: number) {
  const points: number[] = []
  const steps = 48
  for (const [radius, y] of profile) {
    if (radius === 0) continue
    for (let i = 0; i < steps; i++) {
      const [a, b] = [(i / steps) * TAU, ((i + 1) / steps) * TAU]
      points.push(Math.sin(a) * radius, y, Math.cos(a) * radius)
      points.push(Math.sin(b) * radius, y, Math.cos(b) * radius)
    }
  }
  for (let rib = 0; rib < ribs; rib++) {
    const [sin, cos] = [Math.sin((rib / ribs) * TAU), Math.cos((rib / ribs) * TAU)]
    profile.slice(1).forEach(([radius, y], i) => {
      const [before, beforeY] = profile[i]
      points.push(sin * before, beforeY, cos * before, sin * radius, y, cos * radius)
    })
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  return geometry
}

/** The twelve edges of a bar that stands on its end. */
function crate(width: number, length: number, depth: number) {
  const box = new THREE.BoxGeometry(width, length, depth).translate(0, length / 2, 0)
  const edges = new THREE.EdgesGeometry(box)
  box.dispose()
  return edges
}

export function createStool(
  { height, radius, shape = 'classic' }: StoolSize,
  materials: StoolMaterials,
) {
  const spec = SHAPES[shape]
  const square = shape === 'classic'
  const object = new THREE.Group()
  const parts: StoolPart[] = []
  const meshes: THREE.Mesh[] = []
  const drawings: THREE.LineSegments[] = []

  const solid = (group: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    meshes.push(mesh)
  }
  const drawn = (group: THREE.Group, geometry: THREE.BufferGeometry) => {
    const drawing = new THREE.LineSegments(geometry, materials.lines)
    drawing.visible = false
    group.add(drawing)
    drawings.push(drawing)
  }
  const add = (name: string, kind: StoolPart['kind'], home: Pose, parent: THREE.Object3D) => {
    const group = new THREE.Group()
    group.name = name
    place(group, home)
    parent.add(group)
    const part: StoolPart = {
      name,
      kind,
      object: group,
      home,
      apart: home.position.clone(),
      broken: pose(home.position.clone(), home.quaternion.clone()),
    }
    parts.push(part)
    return part
  }

  // --- measures --------------------------------------------------------------------------------
  const thick = radius * spec.seat.thick
  const half = thick / 2
  const apron = radius * spec.seat.apron
  /** The middle of the seat's slab: where the seat is held, and where the legs end inside it. */
  const seatY = height - half
  const size = radius * spec.leg.size
  const footSize = radius * spec.leg.foot
  const lift = square ? (size / Math.SQRT2) * Math.sin(rad(spec.splay)) : footSize * 0.06
  const top = radius * spec.leg.at
  const foot = top + Math.tan(rad(spec.splay)) * (seatY - lift)
  const railY = (height - thick - apron) * spec.rail.height
  const [railTall, railDeep] = [radius * spec.rail.tall, radius * spec.rail.deep]
  const outs = Array.from({ length: spec.legs }, (_, i) => {
    const angle = rad(spec.first) + (i / spec.legs) * TAU
    return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
  })

  /** Where the legs and rails run when the seat has sunk by `sink`. */
  const lay = (sink: number) => {
    const legs = outs.map((out) => ({
      foot: out
        .clone()
        .multiplyScalar(foot + sink * SLIDE)
        .setY(lift),
      top: out
        .clone()
        .multiplyScalar(top)
        .setY(seatY - sink),
    }))
    const y = lift + (railY - lift) * (1 - sink / (seatY - lift))
    const joints = legs.map((leg) =>
      leg.foot.clone().lerp(leg.top, (y - lift) / (leg.top.y - lift)),
    )
    const hub = new THREE.Vector3(0, y, 0)
    const rails = joints.map((joint, i) =>
      square ? { from: joint, to: joints[(i + 1) % joints.length] } : { from: hub, to: joint },
    )
    return { legs, rails, hub }
  }
  const home = lay(0)
  const legLength = home.legs[0].foot.distanceTo(home.legs[0].top)
  const railLength = home.rails[0].from.distanceTo(home.rails[0].to)

  /** Squash and stretch: what a part loses in length it gains in width. */
  const squashed = (at: Pose, share: number) => {
    at.scale.set(1 / Math.sqrt(share), share, 1 / Math.sqrt(share))
    return at
  }
  const seatPose = (sink: number) =>
    squashed(pose(new THREE.Vector3(0, seatY - sink, 0)), 1 - (FLATTEN * sink) / height)
  const legPose = ({ foot: from, top: to }: { foot: THREE.Vector3; top: THREE.Vector3 }) =>
    squashed(pose(from.clone(), aim(to.clone().sub(from), FRONT)), from.distanceTo(to) / legLength)
  const railPose = ({ from, to }: { from: THREE.Vector3; to: THREE.Vector3 }) => {
    const along = to.clone().sub(from)
    const at = pose(from.clone(), aim(along, new THREE.Vector3().crossVectors(along, UP)))
    at.scale.y = along.length() / railLength
    return at
  }

  // --- seat: two halves that meet where two boards are glued -----------------------------------
  const corners: Profile = square
    ? [
        [0, -half - apron],
        [radius * spec.seat.apronRadius, -half - apron],
        [radius * spec.seat.apronRadius, -half],
        [radius * 0.965, -half],
        [radius, -half + radius * 0.035],
        [radius, half - radius * 0.1],
        [radius * 0.9, half],
        [0, half],
      ]
    : [
        [0, -half],
        [radius * 0.92, -half],
        ...corner(radius * 0.92, -half + radius * 0.08, radius * 0.08, -Math.PI / 2),
        [radius, -half + radius * 0.08],
        [radius, half - radius * 0.08],
        ...corner(radius * 0.92, half - radius * 0.08, radius * 0.08, 0),
        [radius * 0.92, half],
        [0, half],
      ]
  const profile = square ? sanded(corners, radius * 0.014) : corners
  const outline = profile.map(([x, y]) => new THREE.Vector2(x, y))
  const face = new THREE.Shape([
    ...outline,
    ...outline
      .filter(({ x }) => x > 0)
      .reverse()
      .map(({ x, y }) => new THREE.Vector2(-x, y)),
  ])

  const seat = add('seat', 'seat', seatPose(0), object)
  seat.apart.y += height * APART.seat
  drawn(
    seat.object,
    sketch(square ? corners : [corners[0], [radius, -half], [radius, half], corners.at(-1)!], 24),
  )

  /** What the halves lie on after the collapse, and how high that is. */
  const pile = square ? railTall : railDeep
  for (const side of [1, -1]) {
    const part = add(side > 0 ? 'seatA' : 'seatB', 'half', pose(), seat.object)
    solid(
      part.object,
      new THREE.LatheGeometry(outline, 40, -side * (Math.PI / 2), Math.PI),
      materials.plank,
    )
    // the broken face: the end grain of the boards
    const cut = new THREE.ShapeGeometry(face)
    if (side > 0) cut.rotateY(Math.PI)
    solid(part.object, cut, materials.plank)
    part.broken.position.set(
      side * radius * 0.07,
      pile + half + apron - seatY,
      side * radius * 0.26,
    )
    part.broken.quaternion.setFromEuler(new THREE.Euler(side * 0.04, side * 0.15, 0))
  }

  // --- legs ------------------------------------------------------------------------------------
  /** After the collapse the legs lie around the seat like the blades of a pinwheel. */
  const ring = Math.max(radius * 1.5, (legLength / 2 / Math.tan(Math.PI / spec.legs)) * 1.12)
  home.legs.forEach((line, i) => {
    const part = add(`leg${i}`, 'leg', legPose(line), object)
    if (square) {
      const bar = new RoundedBoxGeometry(size, legLength, size, 3, size * 0.14)
      solid(part.object, bar.translate(0, legLength / 2, 0), materials.dowel)
      drawn(part.object, crate(size, legLength, size))
    } else {
      const [slim, wide] = [footSize / 2, size / 2]
      const turned: Profile = [
        [0, 0],
        [slim * 0.5, slim * 0.08],
        [slim * 0.86, slim * 0.36],
        [slim, slim * 0.9],
        [wide, legLength],
      ]
      solid(
        part.object,
        new THREE.LatheGeometry(
          turned.map(([x, y]) => new THREE.Vector2(x, y)),
          28,
        ),
        materials.dowel,
      )
      drawn(
        part.object,
        sketch([turned[0], turned[3], [(slim + wide) / 2, legLength / 2], turned[4]], 8),
      )
    }
    part.apart.addScaledVector(outs[i], radius * APART.leg)

    const along = new THREE.Vector3().crossVectors(UP, outs[i]).applyAxisAngle(UP, rad(12))
    part.broken.position
      .copy(outs[i])
      .multiplyScalar(ring)
      .addScaledVector(along, -legLength / 2)
      .setY((size + footSize) / 4)
    part.broken.quaternion.copy(aim(along, UP))
  })

  // --- rails, or spokes that meet in a knob ----------------------------------------------------
  home.rails.forEach((line, i) => {
    const part = add(`rail${i}`, 'rail', railPose(line), object)
    if (square) {
      const bar = new RoundedBoxGeometry(railTall, railLength, railDeep, 3, railDeep * 0.2)
      solid(part.object, bar.translate(0, railLength / 2, 0), materials.dowel)
      drawn(part.object, crate(railTall, railLength, railDeep))
    } else {
      const spoke: Profile = [
        [railDeep / 2, 0],
        [railDeep / 2, railLength],
      ]
      solid(
        part.object,
        new THREE.LatheGeometry(
          spoke.map(([x, y]) => new THREE.Vector2(x, y)),
          20,
        ),
        materials.dowel,
      )
      drawn(part.object, sketch(spoke, 6))
    }
    // it drops where it is, and turns a little as it lands
    part.broken.position.setY(pile / 2)
    part.broken.quaternion.premultiply(
      new THREE.Quaternion().setFromAxisAngle(UP, rad(i % 2 ? 7 : -5)),
    )
  })
  if (!square) {
    const round = railDeep * 0.62
    const ball: Profile = Array.from({ length: 9 }, (_, i) => {
      const angle = -Math.PI / 2 + (i / 8) * Math.PI
      return [Math.cos(angle) * round, Math.sin(angle) * round] as const
    })
    const part = add('knob', 'knob', pose(home.hub.clone()), object)
    solid(
      part.object,
      new THREE.LatheGeometry(
        ball.map(([x, y]) => new THREE.Vector2(x, y)),
        20,
      ),
      materials.dowel,
    )
    drawn(part.object, sketch(ball, 6))
    // it rolls out between two legs
    part.broken.position
      .copy(outs[0])
      .applyAxisAngle(UP, Math.PI / spec.legs)
      .multiplyScalar(radius * 1.3)
      .setY(round)
  }

  return {
    object,
    parts,
    height,
    radius,
    /** How far the feet stand from the middle, and how far the pieces lie after the collapse. */
    footprint: foot,
    spread: Math.hypot(ring, legLength / 2) + radius * 0.3,
    /**
     * Where every part is when a weight has pushed the seat down by `sink`: the legs spread and
     * shorten, the rails follow them, the seat gets flatter. `top` is where the weight then lies.
     */
    pressed: (sink: number) => {
      const now = lay(sink)
      const at = seatPose(sink)
      const poses = new Map<string, Pose>([['seat', at]])
      now.legs.forEach((line, i) => poses.set(`leg${i}`, legPose(line)))
      now.rails.forEach((line, i) => poses.set(`rail${i}`, railPose(line)))
      poses.set('knob', pose(now.hub))
      return { poses, top: at.position.y + half * at.scale.y }
    },
    /** Wood, or only the lines. */
    setDrawn: (on: boolean) => {
      meshes.forEach((mesh) => (mesh.visible = !on))
      drawings.forEach((drawing) => (drawing.visible = on))
    },
    dispose: () => {
      meshes.forEach((mesh) => mesh.geometry.dispose())
      drawings.forEach((drawing) => drawing.geometry.dispose())
    },
  }
}

export type Stool = ReturnType<typeof createStool>
