import * as THREE from 'three'

const RADIUS = 0.1
const BEVEL = 0.028
const DEPTH = 0.07
/** How far the front of a slab is above its back. */
export const SLAB_FRONT = DEPTH + BEVEL * 2

/**
 * A thin slab with round corners and a bevel that catches the light. Its lower left corner is the
 * origin. `setLength` only moves the right end, so the corners keep their shape.
 */
export function createSlab(height: number, material: THREE.Material) {
  const width = 1
  const inner = { w: width - BEVEL * 2, h: height - BEVEL * 2, r: RADIUS - BEVEL }
  const shape = new THREE.Shape()
    .moveTo(inner.r, 0)
    .lineTo(inner.w - inner.r, 0)
    .absarc(inner.w - inner.r, inner.r, inner.r, -Math.PI / 2, 0, false)
    .lineTo(inner.w, inner.h - inner.r)
    .absarc(inner.w - inner.r, inner.h - inner.r, inner.r, 0, Math.PI / 2, false)
    .lineTo(inner.r, inner.h)
    .absarc(inner.r, inner.h - inner.r, inner.r, Math.PI / 2, Math.PI, false)
    .lineTo(0, inner.r)
    .absarc(inner.r, inner.r, inner.r, Math.PI, Math.PI * 1.5, false) as THREE.Shape
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 3,
    curveSegments: 5,
  }).translate(BEVEL, BEVEL, BEVEL)

  const position = geometry.getAttribute('position')
  const start = Float32Array.from({ length: position.count }, (_, index) => position.getX(index))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  // the right end moves, so the bounds of the first shape are wrong
  mesh.frustumCulled = false
  let length = width

  return {
    mesh,
    setLength(next: number) {
      if (next === length) return
      length = next
      start.forEach((x, index) => {
        if (x > width / 2) position.setX(index, x + next - width)
      })
      position.needsUpdate = true
    },
    dispose: () => geometry.dispose(),
  }
}
