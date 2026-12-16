import * as THREE from 'three'

/** A bright studio: white walls, a big soft light above and a strip on each side. */
function createStudio(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color(0.5, 0.5, 0.52)
  const panel = new THREE.PlaneGeometry(1, 1)
  const softbox = (
    power: number,
    width: number,
    height: number,
    ...at: [number, number, number]
  ) => {
    const light = new THREE.Mesh(
      panel,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(power, power, power),
        side: THREE.DoubleSide,
      }),
    )
    light.scale.set(width, height, 1)
    light.position.set(...at)
    light.lookAt(0, 0, 0)
    studio.add(light)
  }
  softbox(3.2, 9, 6, -2, 9, 4)
  softbox(2.6, 2.5, 8, -9, 2, -3)
  softbox(2.6, 2.5, 8, 9, 2, -3)
  const generator = new THREE.PMREMGenerator(renderer)
  const target = generator.fromScene(studio, 0.04, 0.1, 100)
  generator.dispose()
  panel.dispose()
  studio.traverse(
    (child) => child instanceof THREE.Mesh && (child.material as THREE.Material).dispose(),
  )
  return target
}

/** Lights `scene` like a product photo. `reach` is how far around `middle` shadows are drawn. */
export function createLighting(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  { middle, reach, shadowSize = 1024 }: { middle: number; reach: number; shadowSize?: number },
) {
  const studio = createStudio(renderer)
  scene.environment = studio.texture
  scene.environmentIntensity = 0.75
  const sun = new THREE.DirectionalLight('#fff6ea', 1.9)
  sun.position.set(-3, middle + 6, 5)
  sun.target.position.set(0, middle, 0)
  sun.castShadow = true
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  sun.shadow.radius = 6
  sun.shadow.normalBias = 0.05
  // the hat shades the face without hiding it
  sun.shadow.intensity = 0.55
  Object.assign(sun.shadow.camera, {
    left: -reach,
    right: reach,
    top: reach,
    bottom: -reach,
    near: 1,
    far: 18,
  })
  const front = new THREE.DirectionalLight('#ffffff', 0.9)
  front.position.set(1.5, middle, 8)
  const lights = new THREE.Group()
  lights.add(sun, sun.target, front)
  scene.add(lights)

  return {
    /** Turns the whole studio, in radians, so that every side can be seen well lit. */
    turn: (angle: number) => {
      lights.rotation.y = angle
      scene.environmentRotation.y = angle
    },
    dispose: () => {
      sun.dispose()
      studio.dispose()
    },
  }
}
