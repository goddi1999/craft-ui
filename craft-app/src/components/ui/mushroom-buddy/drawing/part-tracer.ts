import * as THREE from 'three'

import { traceContours, type Contour } from './contours'
import { BOARD, POINT } from './drawing.constants'

/** Height of the picture that the outlines are read from, in pixels. */
const DETAIL = 480

/**
 * Finds the outlines of the shapes under `root` as the camera sees them. Every shape is drawn in
 * a flat colour of its own, so what one shape hides of another is left out by itself, in any pose
 * and from any side.
 */
export function createPartTracer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  root: THREE.Object3D,
) {
  const target = new THREE.WebGLRenderTarget(1, 1)
  const flat = new Map<number, THREE.MeshBasicMaterial>()
  const flatOf = (part: number) => {
    const known = flat.get(part)
    if (known) return known
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false })
    material.color.setRGB(part / 255, 0, 0, THREE.LinearSRGBColorSpace)
    flat.set(part, material)
    return material
  }

  return {
    /** `isWanted` leaves out the outlines of other shapes, which still hide what is behind them. */
    trace: (
      camera: THREE.PerspectiveCamera,
      isWanted: (shape: THREE.Mesh) => boolean = () => true,
    ): Contour[] => {
      const width = Math.round(DETAIL * camera.aspect)
      target.setSize(width, DETAIL)

      const undo: (() => void)[] = []
      const parts = new Set<THREE.Object3D>()
      let part = 0
      root.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return
        part += 1
        parts.add(child)
        const { material } = child
        child.material = flatOf(isWanted(child) ? part : 0)
        undo.push(() => (child.material = material))
      })
      scene.traverse((child) => {
        const isDrawn =
          child instanceof THREE.Mesh ||
          child instanceof THREE.LineSegments ||
          child instanceof THREE.Points
        if (!isDrawn || parts.has(child) || !child.visible) return
        child.visible = false
        undo.push(() => (child.visible = true))
      })
      // the shadows stay on: three.js uploads a changed face along with them, and without them this
      // would see the face of the picture before
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      const pixels = new Uint8Array(width * DETAIL * 4)
      renderer.readRenderTargetPixels(target, 0, 0, width, DETAIL, pixels)
      renderer.setRenderTarget(null)
      undo.forEach((back) => back())

      // rows come from the bottom up
      const labels = new Uint8Array(width * DETAIL)
      for (let y = 0; y < DETAIL; y++) {
        const row = (DETAIL - 1 - y) * width
        for (let x = 0; x < width; x++) labels[y * width + x] = pixels[(row + x) * 4]
      }
      return traceContours(labels, width, DETAIL, POINT.apart / BOARD)
    },
    dispose: () => {
      target.dispose()
      flat.forEach((material) => material.dispose())
    },
  }
}
export type PartTracer = ReturnType<typeof createPartTracer>
