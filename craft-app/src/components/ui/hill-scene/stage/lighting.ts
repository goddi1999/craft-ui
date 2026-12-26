import * as THREE from 'three'

import type { Paint } from '../assets'

/** Where the light comes from: the upper left, a little in front. */
const FROM = new THREE.Vector3(-0.78, 0.5, 0.36).normalize()
const SUN = 2.5
const SKY = 1.7
const AWAY = 2200

/**
 * Soft daylight. One sun gives every hill a bright left and a deep right side and throws the
 * shadows; the sky fills them, and the warm ground lights the clouds and crowns from below.
 */
export function createLighting(scene: THREE.Scene, paint: Paint) {
  const sun = new THREE.DirectionalLight('#ffffff', SUN)
  // the shared colours themselves, so that a theme changes the light as well
  sun.color = paint.colors.sun
  sun.position.copy(FROM).multiplyScalar(AWAY)
  // the middle of the stack of hills
  sun.target.position.set(0, -80, 750)
  sun.position.add(sun.target.position)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 2.5
  sun.shadow.bias = -0.0004
  sun.shadow.intensity = 0.55
  Object.assign(sun.shadow.camera, {
    left: -900,
    right: 900,
    top: 620,
    bottom: -620,
    near: 100,
    far: AWAY * 2,
  })
  const sky = new THREE.HemisphereLight('#ffffff', '#ffffff', SKY)
  sky.color = paint.colors.cloud
  sky.groundColor = paint.colors.bounce
  scene.add(sun, sun.target, sky)

  return {
    dispose: () => {
      sun.dispose()
      sky.dispose()
    },
  }
}
