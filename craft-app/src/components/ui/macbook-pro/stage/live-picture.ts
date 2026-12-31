import * as THREE from 'three'

/**
 * A picture that changes while it is shown. A WebGL canvas can only be read in the moment it was
 * drawn, so each frame is copied at once and uploaded when the display is drawn next.
 */
export function createLivePicture() {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return {
    texture,
    copy(source: HTMLCanvasElement) {
      if (canvas.width !== source.width || canvas.height !== source.height) {
        canvas.width = source.width
        canvas.height = source.height
        // a texture keeps the size it was made with
        texture.dispose()
      }
      context?.drawImage(source, 0, 0)
      texture.needsUpdate = true
    },
  }
}
