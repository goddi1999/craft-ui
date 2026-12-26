import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

import { BODY, BUTTON, CROSS, DISH } from './dimensions'

const QUARTER = Math.PI / 2

/** The shell seen from the front: a dog bone, with a round hole for the cross pad's dish. */
export function bodyShape({ hole = true } = {}) {
  const { end, radius, waist, fillet } = BODY
  // the hollow's circle touches the bar's lower edge and the round end from outside
  const drop = fillet - waist
  const reach = Math.sqrt((radius + fillet) ** 2 - drop ** 2)
  const inner = end - reach
  const meet = Math.atan2(drop, reach)

  const shape = new THREE.Shape()
  shape.moveTo(inner, waist)
  shape.absarc(inner, waist - fillet, fillet, QUARTER, meet, true)
  shape.absarc(end, 0, radius, meet - Math.PI, QUARTER, false)
  shape.lineTo(-end, radius)
  shape.absarc(-end, 0, radius, QUARTER, 2 * Math.PI - meet, false)
  shape.absarc(-inner, waist - fillet, fillet, Math.PI - meet, QUARTER, true)
  shape.closePath()
  if (hole) shape.holes.push(new THREE.Path().absarc(DISH.x, DISH.y, DISH.radius, 0, Math.PI * 2))
  return shape
}

export function circleShape(radius: number) {
  return new THREE.Shape().absarc(0, 0, radius, 0, Math.PI * 2)
}

/** A pill lying along X: `half` from the middle to the middle of each round end. */
export function stadiumShape(half: number, radius: number) {
  const shape = new THREE.Shape()
  shape.absarc(half, 0, radius, -QUARTER, QUARTER, false)
  shape.absarc(-half, 0, radius, QUARTER, 3 * QUARTER, false)
  shape.closePath()
  return shape
}

/** A plus sign with every corner rounded, the inner ones too, so that light runs over it softly. */
export function crossShape() {
  const { arm, half, corner } = CROSS
  const corners = [
    [half, half],
    [arm, half],
    [arm, -half],
    [half, -half],
    [half, -arm],
    [-half, -arm],
    [-half, -half],
    [-arm, -half],
    [-arm, half],
    [-half, half],
    [-half, arm],
    [half, arm],
  ].map(([x, y]) => new THREE.Vector2(x, y))

  const shape = new THREE.Shape()
  corners.forEach((point, index) => {
    const before = corners.at(index - 1)!
    const after = corners[(index + 1) % corners.length]
    // cut the corner: stop short of it, curve round it, carry on
    const from = point.clone().add(before.clone().sub(point).setLength(corner))
    const to = point.clone().add(after.clone().sub(point).setLength(corner))
    if (index === 0) shape.moveTo(from.x, from.y)
    else shape.lineTo(from.x, from.y)
    shape.quadraticCurveTo(point.x, point.y, to.x, to.y)
  })
  shape.closePath()
  return shape
}

type SoftenOptions = {
  /** Thickness from back to front, rounded edges included. */
  depth: number
  /** How far the edges are rounded over, front and back. */
  bevel: number
  /** Steps round each edge, and along each curve of the outline. */
  steps?: number
  curve?: number
}

/**
 * A flat shape given thickness and soft edges, like something pressed from clay. Its back lies at
 * Z = 0. The outline keeps its size: the rounding goes inwards.
 */
export function soften(shape: THREE.Shape, { depth, bevel, steps = 8, curve = 48 }: SoftenOptions) {
  const extruded = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: steps,
    curveSegments: curve,
  })
  extruded.translate(0, 0, bevel)
  // extruding gives every face its own corners; joined, the light rolls over the edges unbroken
  extruded.deleteAttribute('uv')
  extruded.deleteAttribute('normal')
  const geometry = mergeVertices(extruded, 1e-4)
  extruded.dispose()
  geometry.computeVertexNormals()
  return geometry
}

/** A round button turned on a lathe: straight sides, a rolled edge and a slightly domed top. */
export function buttonGeometry() {
  const { radius, rise } = BUTTON
  const edge = 0.05
  const dome = 0.022
  const top = rise - dome
  const profile = [new THREE.Vector2(radius, 0), new THREE.Vector2(radius, top - edge)]
  for (let step = 1; step <= 8; step++) {
    const angle = (step / 8) * QUARTER
    profile.push(
      new THREE.Vector2(
        radius - edge + Math.cos(angle) * edge,
        top - edge + Math.sin(angle) * edge,
      ),
    )
  }
  const flat = radius - edge
  for (let step = 1; step <= 8; step++) {
    const share = step / 8
    profile.push(new THREE.Vector2(flat * (1 - share), top + dome * (1 - (1 - share) ** 2)))
  }
  // a lathe turns round Y; the button faces Z
  return new THREE.LatheGeometry(profile, 48).rotateX(QUARTER)
}
