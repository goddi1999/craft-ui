import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/*
 * Light for a clean, toy-like look: a warm key from the upper left that throws the only shadow, a
 * cooler fill from the right so that no side goes dark, and a sky whose ground is warm, as if the
 * wood lit itself from below. The room is only there for the highlight on the varnish.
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

  const key = new THREE.DirectionalLight('#fff1dc', 2.1)
  key.position.set(-reach * 1.3, reach * 3.2, reach * 1.8)
  key.target.position.set(0, reach * 0.4, 0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 10
  key.shadow.normalBias = 0.02
  key.shadow.bias = -0.0005
  key.shadow.intensity = 0.8
  Object.assign(key.shadow.camera, {
    left: -reach * 2.2,
    right: reach * 2.2,
    top: reach * 2.2,
    bottom: -reach * 2.2,
    near: 0.1,
    far: reach * 9,
  })
  const fill = new THREE.DirectionalLight('#e6efff', 0.7)
  fill.position.set(reach * 2.4, reach * 1.2, reach * 1.6)
  const sky = new THREE.HemisphereLight('#ffffff', '#ffb877', 1.05)
  const lights = new THREE.Group()
  lights.add(key, key.target, fill, sky)
  scene.add(lights)

  return {
    /** Turns the lights with the camera, in radians, so that the picture is lit the same from every side. */
    turn: (angle: number) => {
      lights.rotation.y = angle
      scene.environmentRotation.y = angle
    },
    dispose: () => {
      key.dispose()
      fill.dispose()
      sky.dispose()
      environment.dispose()
    },
  }
}
