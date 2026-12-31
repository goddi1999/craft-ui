import * as THREE from 'three'

import type { Dimensions } from '../geometry/dimensions'

/**
 * The table under the notebook. It is black and fades out, so it shows only where the display's
 * light falls on it.
 */
export function createFloor() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const fade = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    fade.addColorStop(0, '#ffffff')
    fade.addColorStop(0.45, '#8c8c8c')
    fade.addColorStop(1, '#000000')
    context.fillStyle = fade
    context.fillRect(0, 0, size, size)
  }
  const fadeMap = new THREE.CanvasTexture(canvas)
  const material = new THREE.MeshStandardMaterial({
    color: '#060607',
    roughness: 0.55,
    metalness: 0,
    alphaMap: fadeMap,
    transparent: true,
    depthWrite: false,
  })
  const object = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material)
  object.renderOrder = -1

  return {
    object,
    /** The table is there for the display's light only: under the studio light it goes away. */
    place: (d: Dimensions, studio: number) => {
      material.opacity = Math.max(0, 1 - studio * 3)
      object.visible = material.opacity > 0
      object.scale.set(d.width * 3.2, 1, d.depth * 3.6)
      object.position.set(0, -0.05, d.depth * 0.35)
    },
    dispose: () => {
      object.geometry.dispose()
      material.dispose()
      fadeMap.dispose()
    },
  }
}
