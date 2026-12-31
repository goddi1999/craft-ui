import * as THREE from 'three'

import type { Dimensions } from '../geometry/dimensions'
import { drawLabel } from './textures'

/** How far the lines stand off the notebook, the length of their end marks, the labels' height. */
const OFF = 16
const TICK = 4
const LABEL = 17

const centimetres = (millimetres: number) => `${(millimetres / 10).toFixed(2)} cm`

/** Width, depth and height drawn in the room, next to the closed notebook. */
export function createMeasure(d: Dimensions) {
  const [x, z] = [d.width / 2, d.depth / 2]
  const lines = [
    // width, in front
    [-x, 0, z + OFF, x, 0, z + OFF],
    [-x, 0, z + OFF - TICK, -x, 0, z + OFF + TICK],
    [x, 0, z + OFF - TICK, x, 0, z + OFF + TICK],
    // depth, on the right
    [x + OFF, 0, -z, x + OFF, 0, z],
    [x + OFF - TICK, 0, -z, x + OFF + TICK, 0, -z],
    [x + OFF - TICK, 0, z, x + OFF + TICK, 0, z],
    // height, at the front left corner
    [-x - OFF, 0, z, -x - OFF, d.height, z],
    [-x - OFF - TICK, 0, z, -x - OFF + TICK, 0, z],
    [-x - OFF - TICK, d.height, z, -x - OFF + TICK, d.height, z],
  ].flat()

  const ink = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3))
  const object = new THREE.Group()
  object.add(new THREE.LineSegments(geometry, ink))

  const labels = (
    [
      [centimetres(d.width), 0, 0, z + OFF + LABEL],
      [centimetres(d.depth), x + OFF + LABEL * 2.2, 0, 0],
      [centimetres(d.height), -x - OFF - LABEL * 2.2, d.height / 2, z],
    ] as const
  ).map(([text, atX, atY, atZ]) => {
    const material = new THREE.SpriteMaterial({
      map: drawLabel(text),
      transparent: true,
      opacity: 0,
      depthTest: false,
    })
    const sprite = new THREE.Sprite(material)
    sprite.scale.set(LABEL * 4, LABEL, 1)
    sprite.position.set(atX, atY, atZ)
    object.add(sprite)
    return material
  })
  object.visible = false

  return {
    object,
    /** 0 is hidden, 1 fully drawn. */
    setStrength: (share: number) => {
      object.visible = share > 0.01
      ink.opacity = share * 0.7
      for (const label of labels) label.opacity = share
    },
    dispose: () => {
      geometry.dispose()
      ink.dispose()
      for (const label of labels) {
        label.map?.dispose()
        label.dispose()
      }
    },
  }
}
