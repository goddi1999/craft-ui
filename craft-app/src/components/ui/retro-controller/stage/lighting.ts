import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/*
 * Light for matt clay on a light table: a wide sky that leaves no side dark, one key from above
 * and a little to the left that throws the only shadows, and a made-up room at low strength, so
 * that the rounded edges get a soft gradient rather than a highlight.
 */
export function createLighting(renderer: THREE.WebGLRenderer, scene: THREE.Scene, reach: number) {
  // a made-up room is prefiltered by hand; a loaded .hdr file would be assigned as it is
  const generator = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = generator.fromScene(room, 0.04)
  room.dispose()
  generator.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.42

  const key = new THREE.DirectionalLight('#ffffff', 1.3)
  key.position.set(-reach * 0.35, reach * 1.25, reach * 1.6)
  key.target.position.set(0, 0, 0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 7
  key.shadow.normalBias = 0.012
  key.shadow.bias = -0.0004
  key.shadow.intensity = 0.45
  Object.assign(key.shadow.camera, {
    left: -reach * 0.62,
    right: reach * 0.62,
    top: reach * 0.4,
    bottom: -reach * 0.4,
    near: 0.1,
    far: reach * 4,
  })
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d9de', 1.08)
  // the sky's "up" is the viewer: the pad's face looks at it
  sky.position.set(0, 0.4, 1)
  scene.add(key, key.target, sky)

  return {
    dispose: () => {
      key.dispose()
      sky.dispose()
      environment.dispose()
    },
  }
}
