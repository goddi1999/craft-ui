import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/** A block of cast iron with a handle, as wide as the seat. It stands on y = 0 and starts hidden. */
export function createWeight(radius: number, lines: THREE.Material) {
  const [width, tall, deep] = [radius * 1.15, radius * 0.72, radius * 0.95]
  const object = new THREE.Group()
  object.name = 'weight'
  object.visible = false

  const iron = new THREE.MeshStandardMaterial({ color: '#3c404b', roughness: 0.5, metalness: 0.4 })
  const block = new THREE.Mesh(
    new RoundedBoxGeometry(width, tall, deep, 4, radius * 0.11).translate(0, tall / 2, 0),
    iron,
  )
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.24, radius * 0.06, 12, 24, Math.PI),
    iron,
  )
  handle.position.y = tall - radius * 0.03
  const solids = [block, handle]
  solids.forEach((mesh) => (mesh.castShadow = true))

  const box = new THREE.BoxGeometry(width, tall, deep).translate(0, tall / 2, 0)
  const drawing = new THREE.LineSegments(new THREE.EdgesGeometry(box), lines)
  box.dispose()
  drawing.visible = false
  object.add(block, handle, drawing)

  return {
    object,
    setDrawn: (on: boolean) => {
      solids.forEach((mesh) => (mesh.visible = !on))
      drawing.visible = on
    },
    dispose: () => {
      solids.forEach((mesh) => mesh.geometry.dispose())
      drawing.geometry.dispose()
      iron.dispose()
    },
  }
}

export type Weight = ReturnType<typeof createWeight>
