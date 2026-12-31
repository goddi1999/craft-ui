import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import type { Materials } from '../stage/materials'
import {
  BASE_EDGE,
  BEZEL,
  CAMERA,
  deckHeight,
  type Dimensions,
  FEET,
  LID_GAP,
  type Port,
  PORT_HEIGHT,
  PORTS,
  VENT,
} from './dimensions'
import { KEYS, keyRect, WELL } from './keyboard'
import { edge, flat, loftSlab, roundedRect } from './loft'

/** How far one flat layer lies over the one below it. */
const LAYER = 0.02
/** Millimetres from hole to hole in a speaker grille. */
const HOLES = 1.15
/** Width of the polished edge round a port. */
const RIM = 0.3

const faceUp = (shape: THREE.Shape) => flat(shape).rotateX(-Math.PI / 2)
const faceDown = (shape: THREE.Shape) => flat(shape).rotateX(Math.PI / 2)

const circle = (radius: number) => {
  const shape = new THREE.Shape()
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false)
  return shape
}

/** The six-cornered mouth of an HDMI port. */
const hdmi = (width: number, height: number) => {
  const [x, y] = [width / 2, height / 2]
  const shape = new THREE.Shape()
  shape.moveTo(-x, y)
  shape.lineTo(x, y)
  shape.lineTo(x, -y * 0.1)
  shape.lineTo(x * 0.76, -y)
  shape.lineTo(-x * 0.76, -y)
  shape.lineTo(-x, -y * 0.1)
  shape.closePath()
  return shape
}

/** All keys as one mesh. Each takes its legend from the place it has in the keyboard's picture. */
function buildKeys() {
  const keys = KEYS.map((key) => {
    const { x, z, width, depth } = keyRect(key)
    return loftSlab({
      width,
      depth,
      radius: 1.5,
      arc: 3,
      profile: [{ inset: 0, y: 0 }, ...edge(0.4, 0.35, 'in', 2)],
    }).translate(x + width / 2, 0, z + depth / 2)
  })
  const merged = mergeGeometries(keys)
  for (const key of keys) key.dispose()
  const position = merged.getAttribute('position')
  const uv = merged.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / WELL.width, 1 - position.getZ(i) / WELL.depth)
  }
  // the keys were laid out from the well's back left corner: put the well round the origin
  return merged.translate(-WELL.width / 2, 0, -WELL.depth / 2)
}

/** A notebook of the given size around the origin, standing on y = 0, its lid closed. */
export function buildModel(d: Dimensions, materials: Materials) {
  const object = new THREE.Group()
  const deck = deckHeight(d)
  const back = -d.depth / 2

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent: THREE.Object3D,
    at: readonly [number, number, number] = [0, 0, 0],
  ) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...at)
    parent.add(mesh)
    return mesh
  }

  // --- the base ------------------------------------------------------------------------------------
  const { width, depth, corner: radius } = d
  add(
    loftSlab({
      width,
      depth,
      radius,
      profile: [...edge(BASE_EDGE, FEET, 'out'), ...edge(0.5, deck, 'in', 3)],
    }),
    materials.body,
    object,
  )
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      add(new THREE.CylinderGeometry(6, 5.6, FEET, 28), materials.rubber, object, [
        x * (width / 2 - 26),
        FEET / 2,
        z * (depth / 2 - 22),
      ])
    }
  }
  // the hinge: a dark barrel that lies in the back edge
  add(
    new THREE.CylinderGeometry(2.4, 2.4, width - 76, 24).rotateZ(Math.PI / 2),
    materials.black,
    object,
    [0, deck - 2.2, back + 1.2],
  )

  const wellZ = back + d.keyboardBack + WELL.depth / 2
  add(faceUp(roundedRect(WELL.width, WELL.depth, 3.4)), materials.black, object, [
    0,
    deck + LAYER,
    wellZ,
  ])
  add(buildKeys(), materials.keys, object, [0, deck + LAYER, wellZ])

  // the speakers: a field of holes on each side of the keyboard
  const margin = (width - WELL.width) / 2
  const grille = { width: Math.min(margin - 7, 24), depth: WELL.depth - 10 }
  for (const side of [-1, 1]) {
    const holes = faceUp(roundedRect(grille.width, grille.depth, 2))
    const uv = holes.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (uv.getX(i) * grille.width) / HOLES, (uv.getY(i) * grille.depth) / HOLES)
    }
    add(holes, materials.grille, object, [
      side * (WELL.width / 2 + margin / 2),
      deck + LAYER,
      wellZ,
    ])
  }

  const pad = d.trackpad
  const padZ = wellZ + WELL.depth / 2 + d.trackpadGap + pad.depth / 2
  add(faceUp(roundedRect(pad.width + 0.5, pad.depth + 0.5, 4.2)), materials.shade, object, [
    0,
    deck + LAYER,
    padZ,
  ])
  add(faceUp(roundedRect(pad.width, pad.depth, 4)), materials.trackpad, object, [
    0,
    deck + LAYER * 2,
    padZ,
  ])
  // the grip for the finger that opens the lid
  add(flat(roundedRect(72, 1.5, 0.75)), materials.shade, object, [
    0,
    deck - 0.95,
    depth / 2 + LAYER,
  ])

  // --- the ports -------------------------------------------------------------------------------------
  const portUp = PORT_HEIGHT + (d.height - 15) / 2
  const wall = (side: 'left' | 'right') => {
    const sign = side === 'left' ? -1 : 1
    /** A flat shape on the side wall, `layer` layers out, its middle `from` behind the back edge. */
    return (
      shape: THREE.Shape,
      material: THREE.Material,
      from: number,
      layer = 1,
      lift = 0,
      up = portUp,
    ) =>
      add(flat(shape).rotateY((sign * Math.PI) / 2), material, object, [
        sign * (width / 2 + LAYER * layer),
        up + lift,
        back + from,
      ])
  }
  const drawPort = (on: ReturnType<typeof wall>, port: Port) => {
    const { kind, from, width: w, height: h } = port
    if (kind === 'hdmi') {
      on(hdmi(w + RIM * 2, h + RIM * 2), materials.rim, from, 0.5)
      on(hdmi(w, h), materials.port, from)
      on(roundedRect(w * 0.7, 1, 0.3), materials.tongue, from, 2, h * 0.08)
      return
    }
    if (kind === 'jack') {
      on(circle(w / 2 + RIM), materials.rim, from, 0.5)
      on(circle(w / 2), materials.port, from)
      return
    }
    on(roundedRect(w + RIM * 2, h + RIM * 2, h / 2 + RIM), materials.rim, from, 0.5)
    on(roundedRect(w, h, h / 2), materials.port, from)
    if (kind === 'usb-c') on(roundedRect(w * 0.72, 0.7, 0.35), materials.tongue, from, 2)
    if (kind === 'magsafe') {
      on(roundedRect(w - 1.6, h - 1.2, (h - 1.2) / 2), materials.bed, from, 2)
      for (let pin = -2; pin <= 2; pin++) on(circle(0.45), materials.port, from + pin * 2.2, 3)
    }
  }
  for (const side of ['left', 'right'] as const) {
    const on = wall(side)
    for (const port of PORTS[side]) drawPort(on, port)
    const slit = roundedRect(VENT.length, VENT.height, VENT.height / 2)
    on(slit, materials.port, VENT.from + VENT.length / 2, 1, 0, VENT.up)
  }

  // --- the lid ---------------------------------------------------------------------------------------
  // It turns round its lower back edge. Inside the lid, z is the way from the hinge to the far edge.
  const lid = new THREE.Group()
  lid.position.set(0, deck + LID_GAP, back)
  object.add(lid)
  add(
    loftSlab({
      width,
      depth,
      radius,
      profile: [...edge(0.4, 0, 'out', 3), ...edge(1.3, d.lid, 'in', 5)],
    }).translate(0, 0, depth / 2),
    materials.body,
    lid,
  )
  const inside = roundedRect(width - 1.2, depth - 1.2, radius - 0.6)
  add(faceDown(inside), materials.frame, lid, [0, -LAYER, depth / 2])
  const screen = d.display
  const display = add(
    faceDown(roundedRect(screen.width, screen.height, 5.5)),
    materials.display,
    lid,
    [0, -LAYER * 2, depth - BEZEL - screen.height / 2],
  )
  add(faceDown(roundedRect(CAMERA.width, CAMERA.height, CAMERA.height / 2)), materials.frame, lid, [
    0,
    -LAYER * 3,
    depth - BEZEL - CAMERA.fromTop - CAMERA.height / 2,
  ])
  add(faceDown(inside), materials.glass, lid, [0, -LAYER * 4, depth / 2])

  // the mark on the lid stands upright for someone who looks at the open notebook from behind
  const logo = add(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(Math.PI),
    materials.logo,
    lid,
    [0, d.lid + LAYER, depth / 2],
  )
  logo.visible = false

  // the display lights what is in front of it: a light as large as the picture, facing the keys
  const glow = new THREE.RectAreaLight('#a9c8ff', 0, screen.width, screen.height)
  glow.position.set(0, -LAYER * 6, depth - BEZEL - screen.height / 2)
  glow.rotation.x = -Math.PI / 2
  lid.add(glow)

  return {
    object,
    lid,
    display,
    logo,
    glow,
    dispose: () => {
      object.traverse((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose()
      })
    },
  }
}

export type Model = ReturnType<typeof buildModel>
