import * as THREE from 'three'

import { createRandom } from './random'

const SIZE = 512

/**
 * The nap of felt: soft specks that repeat without a seam. Red and green hold the slope of the
 * specks, to bend the light, and blue their height, to darken the gaps.
 */
export function createGrainTexture() {
  const random = createRandom(7)
  const at = (x: number, y: number) => ((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)
  let height = Float32Array.from({ length: SIZE * SIZE }, random)
  // two passes of a small blur turn white noise into specks a few texels wide
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(SIZE * SIZE)
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const sides =
          height[at(x - 1, y)] + height[at(x + 1, y)] + height[at(x, y - 1)] + height[at(x, y + 1)]
        const corners =
          height[at(x - 1, y - 1)] +
          height[at(x + 1, y - 1)] +
          height[at(x - 1, y + 1)] +
          height[at(x + 1, y + 1)]
        next[at(x, y)] = (height[at(x, y)] * 4 + sides * 2 + corners) / 16
      }
    }
    height = next
  }

  const data = new Uint8Array(SIZE * SIZE * 4)
  const toByte = (value: number) => THREE.MathUtils.clamp(Math.round(value * 255), 0, 255)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = at(x, y)
      data[i * 4] = toByte(0.5 + (height[at(x + 1, y)] - height[at(x - 1, y)]) * 1.6)
      data[i * 4 + 1] = toByte(0.5 + (height[at(x, y + 1)] - height[at(x, y - 1)]) * 1.6)
      data[i * 4 + 2] = toByte(0.5 + (height[i] - 0.5) * 2.4)
      data[i * 4 + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(data, SIZE, SIZE)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}
