import * as THREE from 'three'

import type { ModelFinish } from '../controller-blueprint.types'
import { BACK_SEAMS, FRONT_SEAM, type Point } from '../geometry/dimensions'
import type { ShellSide } from '../geometry/body'

/** The part of the front plane the shell textures cover, in mm, and their pixels per mm. */
const FRAME = { x: -84, y: -60, width: 168, height: 112 } as const
const SCALE = 12
/** How far the grained part of each grip reaches in from the side, in mm. */
const GRIP_WIDTH = 42

const SHELL = {
  midnight: { grip: '#33373d', middle: '#2a2e33', groove: '#0a0b0d' },
  white: { grip: '#e9eaec', middle: '#24272b', groove: '#0d0e10' },
} as const

const canvas = (width: number, height: number) => {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  return element.getContext('2d')!
}

const finishTexture = (context: CanvasRenderingContext2D, color = false) => {
  const texture = new THREE.CanvasTexture(context.canvas)
  texture.anisotropy = 8
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** Flat coordinates for the shells, seen from the front. */
export function planarUv(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute('position')
  const uv = new Float32Array(position.count * 2)
  for (let i = 0; i < position.count; i++) {
    uv[i * 2] = (position.getX(i) - FRAME.x) / FRAME.width
    uv[i * 2 + 1] = (position.getY(i) - FRAME.y) / FRAME.height
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}

const trace = (context: CanvasRenderingContext2D, line: readonly Point[], mirror: number) => {
  const path = new THREE.SplineCurve(line.map(([x, y]) => new THREE.Vector2(x * mirror, y)))
  path.getSpacedPoints(100).forEach(({ x, y }, i) => {
    const at = [(x - FRAME.x) * SCALE, (FRAME.y + FRAME.height - y) * SCALE] as const
    if (i === 0) context.moveTo(...at)
    else context.lineTo(...at)
  })
}

const seamsOf = (side: ShellSide) => (side === 'front' ? [FRONT_SEAM] : BACK_SEAMS)

function strokeSeams(context: CanvasRenderingContext2D, side: ShellSide, width: number) {
  context.lineWidth = width * SCALE
  context.lineCap = 'round'
  for (const mirror of [1, -1]) {
    for (const seam of seamsOf(side)) {
      context.beginPath()
      trace(context, seam, mirror)
      context.stroke()
    }
  }
}

/** The two colours of a shell, with the seam between them. */
export function shellColor(side: ShellSide, finish: ModelFinish) {
  const context = canvas(FRAME.width * SCALE, FRAME.height * SCALE)
  const { grip, middle, groove } = SHELL[finish]
  context.fillStyle = grip
  context.fillRect(0, 0, context.canvas.width, context.canvas.height)
  if (side === 'front') {
    context.fillStyle = middle
    context.beginPath()
    trace(context, FRONT_SEAM, 1)
    // the middle reaches down between the grips and back up along the other seam
    context.lineTo(98 * SCALE, context.canvas.height)
    context.lineTo(70 * SCALE, context.canvas.height)
    const left = [...FRONT_SEAM].reverse()
    left.forEach(([x, y]) =>
      context.lineTo((-x - FRAME.x) * SCALE, (FRAME.y + FRAME.height - y) * SCALE),
    )
    context.closePath()
    context.fill()
  }
  context.strokeStyle = groove
  strokeSeams(context, side, 0.45)
  return finishTexture(context, true)
}

/** Height of a shell: the seams are grooves, and the back of each grip has a fine grain. */
export function shellBump(side: ShellSide) {
  const context = canvas(FRAME.width * SCALE, FRAME.height * SCALE)
  const { width, height } = context.canvas
  context.fillStyle = side === 'back' ? 'rgb(128 0 128)' : '#808080'
  context.fillRect(0, 0, width, height)
  if (side === 'back') {
    // red is the height; green marks where the shader adds the grain
    context.fillStyle = 'rgb(128 255 128)'
    context.fillRect(0, 0, GRIP_WIDTH * SCALE, height)
    context.fillRect(width - GRIP_WIDTH * SCALE, 0, GRIP_WIDTH * SCALE, height)
  }
  context.filter = 'blur(1.5px)'
  context.strokeStyle = 'rgb(28 0 28)'
  strokeSeams(context, side, 0.6)
  return finishTexture(context)
}

/** The knurled band around a stick; the rest of the cap stays smooth. */
export function knurl() {
  const context = canvas(2048, 256)
  const { width, height } = context.canvas
  context.fillStyle = '#808080'
  context.fillRect(0, 0, width, height)
  context.strokeStyle = '#2a2a2a'
  context.lineWidth = 2.4
  const [top, bottom, step] = [height * 0.44, height * 0.97, 16]
  context.beginPath()
  for (let x = -height; x < width + height; x += step) {
    context.moveTo(x, top)
    context.lineTo(x + (bottom - top) * 0.5, bottom)
    context.moveTo(x, top)
    context.lineTo(x - (bottom - top) * 0.5, bottom)
  }
  context.stroke()
  return finishTexture(context)
}

/** Letters pressed into a bumper or trigger. */
export function pressed(label: string) {
  const context = canvas(1024, 512)
  const { width, height } = context.canvas
  context.fillStyle = '#808080'
  context.fillRect(0, 0, width, height)
  // `u` runs around the part and `v` towards the back, so the letters are turned to read from there
  context.translate(
    width * (label.startsWith('R') ? 0.2 : 0.2),
    height * (label.endsWith('1') ? 0.42 : 0.62),
  )
  context.scale(label.startsWith('R') ? 1 : -1, -2.2)
  context.fillStyle = '#303030'
  context.font = '600 44px Inter Variable, system-ui, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.filter = 'blur(0.6px)'
  context.fillText(label, 0, 0)
  return finishTexture(context)
}
