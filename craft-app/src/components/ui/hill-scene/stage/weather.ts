import * as THREE from 'three'

import type { Paint } from '../assets'
import { createRandom } from '../assets/random'
import { PICTURE } from '../hill-scene.constants'

const FLAKES = 220
const STARS = 130
/** In front of every hill, and behind every cloud. */
const NEAR = 2400
const FAR = -1500

/** A soft round dot: points are square without it. */
function createDot() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const context = canvas.getContext('2d')
  if (context) {
    const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16)
    glow.addColorStop(0, '#fff')
    glow.addColorStop(0.55, '#fff')
    glow.addColorStop(1, 'rgb(255 255 255 / 0)')
    context.fillStyle = glow
    context.fillRect(0, 0, 32, 32)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

type Window = { top: number; bottom: number; width: number }

/** Snow in front of the scene and stars behind it. */
export function createWeather(scene: THREE.Scene, paint: Paint) {
  const dot = createDot()
  const random = createRandom(41)

  const createPoints = (count: number, size: number, z: number) => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    const material = new THREE.PointsMaterial({
      size,
      map: dot,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: false,
    })
    const points = new THREE.Points(geometry, material)
    points.position.z = z
    points.frustumCulled = false
    points.visible = false
    scene.add(points)
    return { points, geometry, material }
  }

  // two depths of snow: the near flakes are larger and faster
  const flakes = Array.from({ length: FLAKES }, () => ({
    x: random(),
    y: random(),
    pace: 0.8 + random() * 0.4,
    phase: random() * 6.28,
  }))
  const snow = [
    { ...createPoints(FLAKES / 2, 3, NEAR), speed: 34 },
    { ...createPoints(FLAKES / 2, 5.5, NEAR), speed: 58 },
  ]

  // two groups that glimmer in turn
  const stars = [createPoints(STARS / 2, 2.6, FAR), createPoints(STARS / 2, 1.8, FAR)]
  for (const { geometry } of stars) {
    const position = geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      const x = (random() - 0.5) * PICTURE.widest
      // most of them high up; far above the picture only a tall box shows them
      position.setXYZ(i, x, 20 + random() ** 0.8 * 620, 0)
    }
  }

  return {
    update: (
      time: number,
      view: Window,
      { amount, wind, starry }: { amount: number; wind: number; starry: boolean },
    ) => {
      snow.forEach(({ points, geometry, speed }, depth) => {
        const shown = Math.round((FLAKES / 2) * THREE.MathUtils.clamp(amount, 0, 1))
        points.visible = shown > 0
        geometry.setDrawRange(0, shown)
        if (!shown) return
        const position = geometry.getAttribute('position')
        const tall = view.top - view.bottom + 20
        const wide = view.width + 40
        for (let i = 0; i < shown; i++) {
          const { x, y, pace, phase } = flakes[i + (depth * FLAKES) / 2]
          const fallen = (y * tall + time * speed * pace) % tall
          const across =
            x * wide + 9 * Math.sin(time * 0.9 * pace + phase) + time * wind * speed * 0.5
          position.setXYZ(
            i,
            THREE.MathUtils.euclideanModulo(across, wide) - wide / 2,
            view.top + 10 - fallen,
            0,
          )
        }
        position.needsUpdate = true
      })
      stars.forEach(({ points, material }, group) => {
        points.visible = starry && paint.night.value > 0.01
        material.opacity =
          paint.night.value * (0.72 + 0.28 * Math.sin(time * 1.1 + group * Math.PI))
      })
    },
    dispose: () => {
      for (const { geometry, material } of [...snow, ...stars]) {
        geometry.dispose()
        material.dispose()
      }
      dot.dispose()
    },
  }
}
