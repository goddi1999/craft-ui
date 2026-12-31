import * as THREE from 'three'

import { KEYS, keyRect, WELL } from '../geometry/keyboard'

/** Pixels per millimetre of the keyboard's pictures. */
const SCALE = 8
const FONT = '-apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif'

const canvas = (width: number, height: number) => {
  const element = document.createElement('canvas')
  element.width = Math.round(width)
  element.height = Math.round(height)
  return element.getContext('2d')!
}

/** The legends of every key, drawn where the key is. `glow` leaves out the keys' own colour. */
function drawKeyboard(glow: boolean) {
  const context = canvas(WELL.width * SCALE, WELL.depth * SCALE)
  context.scale(SCALE, SCALE)
  context.fillStyle = glow ? '#000000' : '#131315'
  context.fillRect(0, 0, WELL.width, WELL.depth)
  context.fillStyle = glow ? '#ffffff' : '#e4e4e6'
  context.textBaseline = 'middle'

  const write = (text: string, size: number, x: number, y: number, align: CanvasTextAlign) => {
    context.font = `500 ${size}px ${FONT}`
    context.textAlign = align
    context.fillText(text, x, y)
  }

  for (const key of KEYS) {
    const { x, z, width, depth } = keyRect(key)
    const [middle, bottom] = [x + width / 2, z + depth - 3]
    if (key.upper) {
      write(key.upper, 3.5, middle, z + depth * 0.32, 'center')
      write(key.label, 3.5, middle, z + depth * 0.7, 'center')
    } else if (key.corner === 'left') write(key.label, 2.5, x + 1.8, bottom, 'left')
    else if (key.corner === 'right') write(key.label, 2.5, x + width - 1.8, bottom, 'right')
    else if (key.corner === 'center') write(key.label, 2.3, middle, bottom, 'center')
    else if (key.half) write(key.label, 2.2, middle, z + depth / 2, 'center')
    else write(key.label, 4.6, middle, z + depth / 2 + 0.2, 'center')
  }

  if (!glow) {
    // the fingerprint key in the upper right corner: a ring pressed into the key
    const { x, z, width, depth } = keyRect(KEYS[13])
    context.strokeStyle = '#060607'
    context.lineWidth = 0.5
    context.beginPath()
    context.arc(x + width / 2, z + depth / 2, 5.4, 0, Math.PI * 2)
    context.stroke()
  }

  const texture = new THREE.CanvasTexture(context.canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** The fine grain of blasted, anodised aluminium: a little rougher here, a little smoother there. */
function drawGrain() {
  const size = 256
  const context = canvas(size, size)
  const image = context.createImageData(size, size)
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 205 + Math.random() * 50
    image.data.set([value, value, value, 255], i)
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(context.canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  return texture
}

/** One hole of a speaker grille. Repeated, it becomes the field of holes. */
function drawHole() {
  const size = 32
  const context = canvas(size, size)
  context.fillStyle = '#000000'
  context.beginPath()
  context.arc(size / 2, size / 2, size * 0.3, 0, Math.PI * 2)
  context.fill()
  const texture = new THREE.CanvasTexture(context.canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** A short text on a strip, for a measurement in the room. */
export function drawLabel(text: string) {
  const context = canvas(512, 128)
  context.font = `500 64px ${FONT}`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = '#ffffff'
  context.fillText(text, 256, 68)
  const texture = new THREE.CanvasTexture(context.canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export const createTextures = () => ({
  keys: drawKeyboard(false),
  keyGlow: drawKeyboard(true),
  grain: drawGrain(),
  hole: drawHole(),
})
