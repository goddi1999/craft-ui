import * as THREE from 'three'

/**
 * The soft dark under a thing that stands on the floor, painted once on a canvas. The shadow map
 * says where the sun is; this says that the thing is close to the ground. It is 1 wide: scale it.
 */
export function createContactShadow() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  const fade = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  fade.addColorStop(0, 'rgba(20, 20, 30, 0.55)')
  fade.addColorStop(0.45, 'rgba(20, 20, 30, 0.22)')
  fade.addColorStop(1, 'rgba(20, 20, 30, 0)')
  context.fillStyle = fade
  context.fillRect(0, 0, size, size)

  const map = new THREE.CanvasTexture(canvas)
  // a canvas holds colours as the screen shows them
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  const object = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  object.rotation.x = -Math.PI / 2
  // just above the floor, so that the two do not flicker
  object.position.y = 0.002
  object.renderOrder = 1

  return {
    object,
    /** 1 is the full dark. */
    setStrength: (share: number) => {
      material.opacity = share
    },
    dispose: () => {
      object.geometry.dispose()
      material.dispose()
      map.dispose()
    },
  }
}
