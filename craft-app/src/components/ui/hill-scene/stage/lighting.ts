import * as THREE from 'three'

import type { Paint } from '../assets'
import type { HillLight } from '../hill-scene.types'

/** Where the light comes from: the upper left, a little in front. */
const FROM = new THREE.Vector3(-0.78, 0.5, 0.36).normalize()
const SUN = { day: 2.5, night: 1.9 }
const SKY = { day: 1.7, night: 1.25 }
const SHADOW = 0.55
const AWAY = 2200

/**
 * Soft daylight. One sun gives every hill a bright left and a deep right side and throws the
 * shadows; the sky fills them, and the warm ground lights the clouds and crowns from below. At
 * night the same light is the moon: dimmer, and with less of the sky to fill the shadows.
 */
export function createLighting(scene: THREE.Scene, paint: Paint) {
  const sun = new THREE.DirectionalLight('#ffffff', SUN.day)
  // the shared colours themselves, so that a theme changes the light as well
  sun.color = paint.colors.sun
  // the middle of the stack of hills
  sun.target.position.set(0, -80, 750)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 2.5
  sun.shadow.bias = -0.0004
  Object.assign(sun.shadow.camera, {
    left: -900,
    right: 900,
    top: 620,
    bottom: -620,
    near: 100,
    far: AWAY * 2,
  })
  const sky = new THREE.HemisphereLight('#ffffff', '#ffffff', SKY.day)
  sky.color = paint.colors.cloud
  sky.groundColor = paint.colors.bounce
  scene.add(sun, sun.target, sky)

  let light: HillLight = { brightness: 1, shadows: 1, side: 'left' }
  const aim = () => {
    const side = light.side === 'left' ? 1 : -1
    sun.position
      .set(FROM.x * side, FROM.y, FROM.z)
      .multiplyScalar(AWAY)
      .add(sun.target.position)
    sun.shadow.intensity = Math.min(1, SHADOW * light.shadows)
  }
  aim()

  return {
    set: (next: HillLight) => {
      light = next
      aim()
    },
    /** Follows the paint from day to night. */
    update: () => {
      const night = paint.night.value
      sun.intensity = THREE.MathUtils.lerp(SUN.day, SUN.night, night) * light.brightness
      sky.intensity = THREE.MathUtils.lerp(SKY.day, SKY.night, night) * light.brightness
    },
    dispose: () => {
      sun.dispose()
      sky.dispose()
    },
  }
}
