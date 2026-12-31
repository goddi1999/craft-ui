import * as THREE from 'three'

import type { StageUniforms } from './materials'

const SIZE = 128
/** Half the length and width of one leg of a stitch, as shares of the stitch, and its slant. */
const LEG = { length: 0.86, width: 0.19, slant: 0.36, aside: 0.215 } as const

/** Height of the yarn at a place in the stitch: 0 in the gaps, about 1 on top. */
function yarnAt(x: number, y: number) {
  const side = x < 0.5 ? -1 : 1
  const across = Math.abs(x - 0.5) - LEG.aside
  let height = 0
  // the stitches above and below reach into this one
  for (const row of [-1.5, -0.5, 0.5, 1.5, 2.5]) {
    const up = y - row
    const along = up * Math.cos(LEG.slant) + across * Math.sin(LEG.slant)
    const off = across * Math.cos(LEG.slant) - up * Math.sin(LEG.slant)
    const inside = 1 - (along / LEG.length) ** 2 - (off / LEG.width) ** 2
    if (inside <= 0) continue
    // the yarn is twisted from thin threads
    const twist = Math.sin((along * 3 + off * 7 + side * 0.2) * Math.PI * 2) * 0.1
    height = Math.max(height, Math.sqrt(inside) * (1 + twist))
  }
  return height
}

const FIBRES = 5200

/** Loose threads that stand off the wool and give it a soft outline. They grow on `surface`. */
export function createFuzz(
  surface: THREE.BufferGeometry,
  uniforms: StageUniforms & { uDraft: { value: number } },
) {
  const from = surface.getAttribute('position')
  const normals = surface.getAttribute('normal')
  const points: number[] = []
  const tips: number[] = []
  const at = new THREE.Vector3()
  const way = new THREE.Vector3()
  for (let i = 0; i < FIBRES; i++) {
    const vertex = Math.floor(Math.random() * from.count)
    at.fromBufferAttribute(from, vertex)
    way.fromBufferAttribute(normals, vertex)
    way.x += (Math.random() - 0.5) * 2.4
    way.y += (Math.random() - 0.5) * 2.4
    way.z += (Math.random() - 0.5) * 2.4
    points.push(...at)
    at.addScaledVector(way.normalize(), 0.03 + Math.random() ** 2 * 0.1)
    points.push(...at)
    tips.push(0, 1)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setAttribute('aTip', new THREE.Float32BufferAttribute(tips, 1))
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uSweep: uniforms.uSweep,
      uEdge: uniforms.uEdge,
      uDraft: uniforms.uDraft,
      uColor: { value: new THREE.Color() },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aTip;
      varying float vTip;
      void main() {
        vTip = aTip;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSweep;
      uniform vec3 uEdge;
      uniform float uDraft;
      uniform vec3 uColor;
      varying float vTip;
      void main() {
        if (gl_FragCoord.x < uSweep) discard;
        float shown = dot(vec3(gl_FragCoord.xy, 1.0), uEdge) > 0.0 ? 1.0 - uDraft : 1.0;
        gl_FragColor = vec4(uColor, 0.5 * (1.0 - vTip) * shown);
        #include <colorspace_fragment>
      }
    `,
  })
  return { geometry, material }
}

/** One knitted stitch, a V of two legs, that repeats in both directions. */
export function createWool(anisotropy: number) {
  const bump = new Uint8Array(SIZE * SIZE * 4)
  const shade = new Uint8Array(SIZE * SIZE * 4)
  for (let i = 0; i < SIZE * SIZE; i++) {
    const height = yarnAt(((i % SIZE) + 0.5) / SIZE, (Math.floor(i / SIZE) + 0.5) / SIZE)
    const high = Math.min(height, 1) * 235
    // little light gets down between the yarns
    const light = 105 + 150 * Math.min(height * 1.2, 1)
    bump.set([high, high, high, 255], i * 4)
    shade.set([light, light, light, 255], i * 4)
  }
  const toTexture = (data: Uint8Array<ArrayBuffer>) => {
    const texture = new THREE.DataTexture(data, SIZE, SIZE)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.magFilter = THREE.LinearFilter
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.generateMipmaps = true
    texture.anisotropy = anisotropy
    texture.needsUpdate = true
    return texture
  }
  const textures = { bumpMap: toTexture(bump), map: toTexture(shade) }
  return {
    ...textures,
    dispose: () => Object.values(textures).forEach((texture) => texture.dispose()),
  }
}
