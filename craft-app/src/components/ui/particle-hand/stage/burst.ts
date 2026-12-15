import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  LineSegments,
  ShaderMaterial,
} from 'three'

import { burstFragment, burstVertex } from './shaders'

const SPARKS = 3200
/** Seconds the ring widens before it bursts. */
export const RING_SECONDS = 0.6

/** The light between two fingertips as they meet. */
export function createBurst() {
  const seeds: number[] = []
  const tails: number[] = []
  for (let i = 0; i < SPARKS; i++) {
    const seed = [Math.random(), Math.random(), Math.random(), Math.random()]
    seeds.push(...seed, ...seed)
    tails.push(0, 1)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(SPARKS * 6), 3))
  geometry.setAttribute('seed', new Float32BufferAttribute(seeds, 4))
  geometry.setAttribute('tail', new Float32BufferAttribute(tails, 1))

  const material = new ShaderMaterial({
    vertexShader: burstVertex,
    fragmentShader: burstFragment,
    uniforms: { age: { value: 0 }, burstAt: { value: RING_SECONDS } },
    transparent: true,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  })
  const sparks = new LineSegments(geometry, material)
  sparks.frustumCulled = false
  // Seen a little from above, so the ring reads as a ring.
  sparks.rotation.x = 0.38

  return {
    sparks,
    /** Seconds since the touch; negative before it. */
    setAge(age: number) {
      sparks.visible = age > 0
      material.uniforms.age.value = age
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
