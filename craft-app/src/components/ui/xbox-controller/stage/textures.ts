import * as THREE from 'three'

import type { ModelFinish } from '../xbox-controller.types'
import { BACK_SEAMS, type Point } from '../geometry/dimensions'
import type { ShellSide } from '../geometry/body'

/** The part of the front plane the shell textures cover, in mm, and their pixels per mm. */
const FRAME = { x: -82, y: -62, width: 164, height: 110 } as const
const SCALE = 12
/** How far the grained part of each grip reaches in from the side, in mm. */
const GRIP_WIDTH = 42
/** The matte texture of the front repeats after this many cells of the surface grid. */
const TILE = 8

const SHELL = {
  carbon: { body: '#33363b', groove: '#08090b' },
  white: { body: '#e4e5e7', groove: '#6d7076' },
  red: { body: '#b3121d', groove: '#3c060a' },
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

/**
 * Texture coordinates of a shell. The back is laid out flat, as seen from the front, to place its
 * seams; the front has none and follows its own surface, so that the texture does not stretch.
 */
export function shellUv(geometry: THREE.BufferGeometry, side: ShellSide) {
  if (side === 'front') {
    const uv = geometry.getAttribute('aGrid').clone()
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / TILE, uv.getY(i) / TILE)
    geometry.setAttribute('uv', uv)
    return
  }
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

function strokeSeams(context: CanvasRenderingContext2D, width: number) {
  context.lineWidth = width * SCALE
  context.lineCap = 'round'
  for (const mirror of [1, -1]) {
    for (const seam of BACK_SEAMS) {
      context.beginPath()
      trace(context, seam, mirror)
      context.stroke()
    }
  }
}

/** The colour of a shell, with dark seams on the back. */
export function shellColor(side: ShellSide, finish: ModelFinish) {
  const context = canvas(FRAME.width * SCALE, FRAME.height * SCALE)
  const { body, groove } = SHELL[finish]
  context.fillStyle = body
  context.fillRect(0, 0, context.canvas.width, context.canvas.height)
  if (side === 'back') {
    context.strokeStyle = groove
    strokeSeams(context, 0.4)
  }
  return finishTexture(context, true)
}

/** Height of a shell: a matte texture all over; the back has grooves and grained grips. */
export function shellBump(side: ShellSide) {
  if (side === 'front') return speckle()
  const context = canvas(FRAME.width * SCALE, FRAME.height * SCALE)
  const { width, height } = context.canvas
  context.fillStyle = 'rgb(128 0 128)'
  context.fillRect(0, 0, width, height)
  // red is the height; green marks where the shader adds the grain
  context.fillStyle = 'rgb(128 255 128)'
  context.fillRect(0, 0, GRIP_WIDTH * SCALE, height)
  context.fillRect(width - GRIP_WIDTH * SCALE, 0, GRIP_WIDTH * SCALE, height)
  context.filter = 'blur(1.5px)'
  context.strokeStyle = 'rgb(28 0 28)'
  strokeSeams(context, 0.55)
  return finishTexture(context)
}

/** Fine noise around the middle grey, the same on every load. */
function speckle() {
  const context = canvas(512, 512)
  const { width, height } = context.canvas
  context.fillStyle = '#808080'
  context.fillRect(0, 0, width, height)
  const image = context.getImageData(0, 0, width, height)
  let seed = 7
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647
    image.data[i] = 120 + (seed % 17)
  }
  context.putImageData(image, 0, 0)
  const texture = finishTexture(context)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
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
  const right = label.startsWith('R')
  if (label.endsWith('B')) {
    // along a bumper `v` runs outwards and `u` up and over, so the letters lie on their side
    const reading = right ? -1 : 1
    context.setTransform(0, reading * 1.1, -2.1, 0, width * 0.25, height * 0.5)
  } else {
    // around a trigger, read from behind
    context.setTransform(right ? 1 : -1, 0, 0, -2, width * 0.22, height * 0.62)
  }
  context.fillStyle = '#303030'
  context.font = '600 44px Inter Variable, system-ui, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.filter = 'blur(0.6px)'
  context.fillText(label, 0, 0)
  return finishTexture(context)
}
