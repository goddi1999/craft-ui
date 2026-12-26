import * as THREE from 'three'

import type { Materials, Role } from '../stage/materials'

/** Pixels the letters are drawn at. The plane is scaled, so this only sets how sharp they are. */
const SIZE = 128
const LINE = SIZE * 1.3

type LabelOptions = {
  text: string
  /** World height of one line of text. */
  height: number
  role: Extract<Role, 'ink' | 'faceInk'>
  font: string
  weight?: number
  italic?: boolean
  /** Letter spacing in em. */
  tracking?: number
  uppercase?: boolean
  /** A printed bar under the words, as wide as they are. */
  rule?: boolean
}

export type Label = ReturnType<typeof createLabel>

/** Words printed on the pad: drawn once on a canvas in white, tinted by their material. */
export function createLabel(materials: Materials, options: LabelOptions) {
  const { height, role, font, weight = 500, italic = false, tracking = 0, rule = false } = options
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  const map = new THREE.CanvasTexture(canvas)
  // a canvas holds colours as the screen shows them
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const material = materials.make(role, {
    map,
    transparent: true,
    depthWrite: false,
    roughness: 0.9,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  mesh.receiveShadow = true
  mesh.renderOrder = 2

  const style = `${italic ? 'italic ' : ''}${weight} ${SIZE}px ${font}`
  const draw = (text: string) => {
    const words = options.uppercase ? text.toUpperCase() : text
    const prepare = () => {
      context.font = style
      context.letterSpacing = `${tracking * SIZE}px`
      context.textBaseline = 'middle'
      context.fillStyle = '#fff'
    }
    prepare()
    // italics lean out of their box: leave room at both ends
    const pad = SIZE * 0.25
    const width = Math.max(1, Math.ceil(context.measureText(words).width + pad * 2))
    canvas.width = width
    canvas.height = rule ? LINE * 1.35 : LINE
    // a new size clears the canvas and its settings
    prepare()
    context.fillText(words, pad, LINE / 2)
    if (rule) context.fillRect(pad, LINE * 1.1, width - pad * 2, SIZE * 0.07)
    map.needsUpdate = true
    mesh.scale.set((height * width) / LINE, (height * canvas.height) / LINE, 1)
    // an empty label is no label
    mesh.visible = words.trim() !== ''
  }
  draw(options.text)

  let text = options.text
  return {
    mesh,
    setText: (next: string) => {
      text = next
      draw(next)
    },
    /** Draws the words again, for when the font has only now arrived. */
    redraw: () => draw(text),
    dispose: () => {
      mesh.geometry.dispose()
      map.dispose()
    },
  }
}
