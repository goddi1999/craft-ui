import * as THREE from 'three'

import type { RetroControllerButton } from '../retro-controller.types'
import type { Materials } from '../stage/materials'
import { APART, BODY, BUTTON, CROSS, DISH, FACE, FIELD, PILL, PLATE, WORDMARK } from './dimensions'
import { createLabel, type Label } from './labels'
import { bodyShape, buttonGeometry, circleShape, crossShape, soften, stadiumShape } from './shapes'

/** Just clear of the surface, so that print and surface do not flicker. */
const PRINT = 0.003
const FACE_BUTTONS = ['x', 'a', 'b', 'y'] as const

/** One separate piece of the pad: where it sits, and how far it lifts off when taken apart. */
export type Part = { object: THREE.Object3D; z: number; lift: number }
/** A piece that goes down when pressed. */
export type Key = Part & { travel: number; material: THREE.MeshStandardMaterial }

type ModelOptions = { font: string; wordmark: string; select: string; start: string }

export type Model = ReturnType<typeof createController>

/** The pad, built part by part. Every part is its own object, named after what it is. */
export function createController(materials: Materials, options: ModelOptions) {
  const object = new THREE.Group()
  const parts: Part[] = []
  const labels: Label[] = []
  const geometries: THREE.BufferGeometry[] = []

  const place = (name: string, piece: THREE.Object3D, at: readonly number[], lift: number) => {
    piece.name = name
    piece.position.set(at[0], at[1], at[2])
    piece.traverse((child) => {
      const { material } = child as THREE.Mesh
      // print lies flat on its surface and throws no shadow
      child.castShadow = !(material instanceof THREE.Material && material.transparent)
      child.receiveShadow = true
    })
    object.add(piece)
    const part = { object: piece, z: at[2], lift }
    parts.push(part)
    return part
  }
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    geometries.push(geometry)
    return new THREE.Mesh(geometry, material)
  }
  const print = (label: Label) => {
    labels.push(label)
    return label.mesh
  }

  // --- shell -----------------------------------------------------------------------------------------
  const shell = soften(bodyShape(), { depth: BODY.depth, bevel: BODY.bevel, steps: 12, curve: 72 })
  place('body', mesh(shell, materials.make('body', { roughness: 0.86 })), [0, 0, 0], APART.body)

  const floor = new THREE.CylinderGeometry(DISH.radius + 0.03, DISH.radius + 0.03, DISH.thick, 64)
  floor.rotateX(Math.PI / 2)
  const dishZ = FACE - DISH.sink - DISH.thick / 2
  const dish = mesh(floor, materials.make('body', { roughness: 0.86 }))
  place('dish', dish, [DISH.x, DISH.y, dishZ], APART.dish)

  const wordmark = createLabel(materials, {
    text: options.wordmark,
    height: WORDMARK.height * 0.55,
    role: 'ink',
    font: options.font,
    weight: 800,
    italic: true,
    tracking: 0.02,
    uppercase: true,
    rule: true,
  })
  place('wordmark', print(wordmark), [WORDMARK.x, WORDMARK.y, FACE + PRINT], APART.wordmark)

  // --- cross pad -------------------------------------------------------------------------------------
  const crossDepth = DISH.sink + CROSS.rise
  const crossMaterial = materials.make('control', { roughness: 0.62 })
  const crossMesh = mesh(
    soften(crossShape(), { depth: crossDepth, bevel: CROSS.bevel }),
    crossMaterial,
  )
  crossMesh.userData.cross = true
  // a pivot at the height of the dish floor: the cross rocks on it
  const cross = new THREE.Group()
  cross.add(crossMesh)
  const mark = materials.make('mark', { roughness: 0.7 })
  const dimple = mesh(new THREE.CircleGeometry(CROSS.half * 0.52, 32), mark)
  dimple.position.z = crossDepth + PRINT
  cross.add(dimple)
  const arrow = new THREE.Shape()
  arrow.moveTo(0, 0.045)
  arrow.lineTo(0.05, -0.03)
  arrow.lineTo(-0.05, -0.03)
  arrow.closePath()
  const arrowGeometry = new THREE.ShapeGeometry(arrow)
  geometries.push(arrowGeometry)
  for (let turn = 0; turn < 4; turn++) {
    const tip = new THREE.Mesh(arrowGeometry, mark)
    const angle = (turn * Math.PI) / 2
    const away = (CROSS.arm + CROSS.half) / 2 + 0.02
    tip.position.set(-Math.sin(angle) * away, Math.cos(angle) * away, crossDepth + PRINT)
    tip.rotation.z = angle
    cross.add(tip)
  }
  const crossPart = place('cross', cross, [DISH.x, DISH.y, FACE - DISH.sink], APART.cross)

  // --- pills -----------------------------------------------------------------------------------------
  const pillDepth = PILL.rise + 0.03
  const pillGeometry = soften(stadiumShape(PILL.half, PILL.radius), {
    depth: pillDepth,
    bevel: 0.05,
    curve: 24,
  })
  const pill = (name: 'select' | 'start', text: string) => {
    const material = materials.make('control', { roughness: 0.62 })
    const piece = mesh(pillGeometry, material)
    piece.rotation.z = THREE.MathUtils.degToRad(PILL.slant)
    piece.userData.button = name
    const key = place(name, piece, [PILL.x[name], PILL.y, FACE - 0.03], APART.pill)
    const label = createLabel(materials, {
      text,
      height: PILL.label.height,
      role: 'ink',
      font: options.font,
    })
    const at = [PILL.x[name], PILL.label.y, FACE + PRINT]
    place(`${name}-label`, print(label), at, APART.pillLabel)
    return { key: { ...key, travel: PILL.travel, material }, label }
  }
  const select = pill('select', options.select)
  const start = pill('start', options.start)

  // --- the field with its plates, buttons and letters ------------------------------------------------
  const fieldDepth = FIELD.rise + 0.04
  const field = mesh(
    soften(circleShape(FIELD.radius), { depth: fieldDepth, bevel: 0.022, curve: 96 }),
    materials.make('face', { roughness: 0.78 }),
  )
  place('field', field, [FIELD.x, FIELD.y, FACE - 0.04], APART.field)
  const fieldTop = FACE + FIELD.rise

  const plateDepth = PLATE.rise + 0.02
  for (const [from, to] of PLATE.pairs) {
    const [fromX, fromY] = BUTTON.at[from]
    const [toX, toY] = BUTTON.at[to]
    const half = Math.hypot(toX - fromX, toY - fromY) / 2
    const plate = mesh(
      soften(stadiumShape(half, PLATE.radius), { depth: plateDepth, bevel: 0.024 }),
      materials.make('plate', { roughness: 0.84 }),
    )
    plate.rotation.z = Math.atan2(toY - fromY, toX - fromX)
    const at = [FIELD.x + (fromX + toX) / 2, FIELD.y + (fromY + toY) / 2, fieldTop - 0.02]
    place(`plate-${from}${to}`, plate, at, APART.plate)
  }

  const cap = buttonGeometry()
  const buttons = FACE_BUTTONS.map((name) => {
    const material = materials.make(name, { roughness: 0.58 })
    const piece = mesh(cap, material)
    piece.userData.button = name
    const [x, y] = BUTTON.at[name]
    const at = [FIELD.x + x, FIELD.y + y, fieldTop + PLATE.rise - 0.012]
    const key = { ...place(name, piece, at, APART.button), travel: BUTTON.travel, material }

    const letter = createLabel(materials, {
      text: name,
      height: BUTTON.letterHeight,
      role: 'faceInk',
      font: options.font,
      uppercase: true,
    })
    const [letterX, letterY] = BUTTON.letter[name]
    const letterAt = [FIELD.x + letterX, FIELD.y + letterY, fieldTop + PRINT]
    place(`${name}-letter`, print(letter), letterAt, APART.letter)
    return [name, key] as const
  })

  const keys = {
    select: select.key,
    start: start.key,
    ...(Object.fromEntries(buttons) as Record<(typeof FACE_BUTTONS)[number], Key>),
  }

  return {
    object,
    parts,
    keys,
    /** The cross pad: it rocks as one piece, whichever way is pressed. */
    cross: { ...crossPart, travel: 0.02, material: crossMaterial },
    /** Everything the pointer can press. */
    targets: [crossMesh, ...Object.values(keys).map((key) => key.object)],
    width: (BODY.end + BODY.radius) * 2,
    height: BODY.radius * 2,
    /** Where a button's middle is, in the pad's own space. */
    centreOf: (button: RetroControllerButton, into: THREE.Vector3) => {
      if (button in keys) return into.copy(keys[button as keyof typeof keys].object.position)
      const [x, y] = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[
        button as 'up' | 'down' | 'left' | 'right'
      ]
      const away = (CROSS.arm + CROSS.half) / 2
      return into.set(DISH.x + x * away, DISH.y + y * away, cross.position.z + crossDepth)
    },
    setWords: (words: Partial<Record<'wordmark' | 'select' | 'start', string>>) => {
      if (words.wordmark !== undefined) wordmark.setText(words.wordmark)
      if (words.select !== undefined) select.label.setText(words.select)
      if (words.start !== undefined) start.label.setText(words.start)
    },
    /** Draws every word again, for when the font has only now arrived. */
    redraw: () => labels.forEach((label) => label.redraw()),
    dispose: () => {
      geometries.forEach((geometry) => geometry.dispose())
      labels.forEach((label) => label.dispose())
    },
  }
}
