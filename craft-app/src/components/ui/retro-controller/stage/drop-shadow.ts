import * as THREE from 'three'

import { bodyShape } from '../model/shapes'

/** World size of the plane the shadow is painted on, and pixels per unit. */
const AREA = { width: 7.2, height: 4.2 }
const SCALE = 128
/** Two layers: a wide, faint one for the room and a tight one where the pad touches the table. */
const LAYERS = [
  { blur: 0.46, drop: 0.36, alpha: 0.22 },
  { blur: 0.12, drop: 0.1, alpha: 0.22 },
]
/** Drawn this far off the canvas, so that only the blurred shadow lands on it. */
const AWAY = 4000

/**
 * The pad's shadow on the table under it, painted once from its outline. A shadow map cannot be
 * this soft; the picture this follows has almost no edge at all.
 */
export function createDropShadow() {
  const canvas = document.createElement('canvas')
  canvas.width = AREA.width * SCALE
  canvas.height = AREA.height * SCALE
  const context = canvas.getContext('2d')!
  const outline = bodyShape({ hole: false }).getPoints(48)

  for (const { blur, drop, alpha } of LAYERS) {
    context.save()
    context.shadowColor = `rgba(18, 18, 24, ${alpha})`
    context.shadowBlur = blur * SCALE
    context.shadowOffsetX = AWAY
    context.shadowOffsetY = drop * SCALE
    context.translate(canvas.width / 2 - AWAY, canvas.height / 2)
    // the canvas counts downwards
    context.scale(SCALE, -SCALE)
    context.beginPath()
    outline.forEach(({ x, y }, index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)))
    context.closePath()
    context.fill()
    context.restore()
  }

  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const object = new THREE.Mesh(new THREE.PlaneGeometry(AREA.width, AREA.height), material)
  object.name = 'drop-shadow'
  object.position.z = -0.002
  object.renderOrder = -1

  return {
    object,
    /** 1 is the full dark. */
    setStrength: (share: number) => {
      material.opacity = share
    },
    dispose: () => {
      object.geometry.dispose()
      material.dispose()
      map.dispose()
    },
  }
}
