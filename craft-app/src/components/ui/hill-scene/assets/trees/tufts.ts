import * as THREE from 'three'

/** One bit of foliage: where it sits, and how far the leaves must be gone before it goes too. */
export type Tuft = { x: number; y: number; z: number; order: number }

/** The order of the solid body inside a crown, which gives way first of all. */
const BODY = -1

/** Tells the felt material which tuft every point of `geometry` belongs to. */
export function markTufts(geometry: THREE.BufferGeometry, tufts: readonly Tuft[], points: number) {
  const pivot = new Float32Array(tufts.length * points * 3)
  const order = new Float32Array(tufts.length * points)
  tufts.forEach((tuft, index) => {
    for (let i = index * points; i < (index + 1) * points; i++) {
      pivot.set([tuft.x, tuft.y, tuft.z], i * 3)
      order[i] = tuft.order
    }
  })
  geometry.setAttribute('pivot', new THREE.BufferAttribute(pivot, 3))
  geometry.setAttribute('order', new THREE.BufferAttribute(order, 1))
}

/** Marks a solid body: it draws in towards `height` on the trunk. */
export function markBody(geometry: THREE.BufferGeometry, height: number) {
  const { count } = geometry.getAttribute('position')
  const pivot = Float32Array.from({ length: count * 3 }, (_, i) => (i % 3 === 1 ? height : 0))
  geometry.setAttribute('pivot', new THREE.BufferAttribute(pivot, 3))
  geometry.setAttribute('order', new THREE.BufferAttribute(new Float32Array(count).fill(BODY), 1))
}
