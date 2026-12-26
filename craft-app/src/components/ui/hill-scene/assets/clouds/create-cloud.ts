import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

import type { Paint } from '../paint'
import type { HillAsset } from '../types'

/** One ball of wool: its middle and its radius, in picture units, y up. */
export type Puff = readonly [x: number, y: number, z: number, radius: number]

type CloudOptions = {
  name: string
  puffs: readonly Puff[]
  /** Length of the fluff. */
  fluff: number
  /** Over how many units two puffs melt into each other: just the crease, so each stays round. */
  melt?: number
}

/** Layers of fluff over the surface, and how fine the mesh under them is. */
const SHELLS = 9
const DETAIL = 40

const softMin = (a: number, b: number, reach: number) => {
  const h = Math.max(reach - Math.abs(a - b), 0) / reach
  return Math.min(a, b) - (h * h * reach) / 4
}

const NOISE = /* glsl */ `
  float speck(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float wool(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(speck(i), speck(i + vec3(1, 0, 0)), f.x),
        mix(speck(i + vec3(0, 1, 0)), speck(i + vec3(1, 1, 0)), f.x), f.y),
      mix(
        mix(speck(i + vec3(0, 0, 1)), speck(i + vec3(1, 0, 1)), f.x),
        mix(speck(i + vec3(0, 1, 1)), speck(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`

/** Cotton wool: the same surface drawn a few times, each a little further out and full of holes. */
function createWoolMaterial(paint: Paint, fluff: number) {
  const material = new THREE.MeshStandardMaterial({ roughness: 1 })
  material.color = paint.colors.cloud
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFluff = { value: fluff }
    shader.uniforms.uBounce = { value: paint.colors.bounce }
    shader.vertexShader =
      `uniform float uFluff;
      attribute float occlusion;
      varying vec3 vWool;
      varying float vShell;
      varying float vOcclusion;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vWool = position;
        vShell = float(gl_InstanceID) / ${SHELLS.toFixed(1)};
        vOcclusion = occlusion;
        transformed += normal * vShell * uFluff;`,
      )
    shader.fragmentShader =
      `uniform vec3 uBounce;
      varying vec3 vWool;
      varying float vShell;
      varying float vOcclusion;
      ${NOISE}` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        float tuft = wool(vWool * 0.42) * 0.45 + wool(vWool * 1.25) * 0.55;
        if (vShell > 0.0 && tuft < 0.2 + vShell * 0.62) discard;
        diffuseColor.rgb *= (0.93 + 0.09 * vShell) * (1.0 - vOcclusion * (1.0 - 0.4 * vShell));`,
        )
        .replace(
          '#include <opaque_fragment>',
          `// wool lets light through: the underside glows in the colour of the ground
        outgoingLight += uBounce * 0.09 * smoothstep(0.35, -0.9, normal.y);
        #include <opaque_fragment>`,
        )
  }
  material.customProgramCacheKey = () => 'hill-scene-wool'
  return material
}

/** A cloud of cotton wool. The origin is its middle. */
export function createCloud(
  paint: Paint,
  { name, puffs, fluff, melt = 8 }: CloudOptions,
): HillAsset {
  const middle = new THREE.Vector3()
  const size = new THREE.Vector3()
  const box = new THREE.Box3()
  for (const [x, y, z, radius] of puffs) {
    box.expandByPoint(middle.set(x - radius, y - radius, z - radius))
    box.expandByPoint(middle.set(x + radius, y + radius, z + radius))
  }
  box.getSize(size)
  box.getCenter(middle)

  /** Distance to the surface, below 0 inside. */
  const field = (x: number, y: number, z: number) => {
    let near = Infinity
    for (const [px, py, pz, radius] of puffs) {
      const away = Math.hypot(x - px, y - py, z - pz) - radius
      near = near === Infinity ? away : softMin(near, away, melt)
    }
    return near
  }

  // a ball, pulled in from outside until every point of it lies on the puffs
  const ball = new THREE.IcosahedronGeometry(1, DETAIL)
  ball.deleteAttribute('uv')
  ball.deleteAttribute('normal')
  const geometry = mergeVertices(ball)
  ball.dispose()
  const position = geometry.getAttribute('position')
  const normals = new Float32Array(position.count * 3)
  const occlusion = new Float32Array(position.count)
  const heading = new THREE.Vector3()
  const point = new THREE.Vector3()
  const slope = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    heading.fromBufferAttribute(position, i).multiply(size)
    const reach = heading.length()
    heading.divideScalar(reach)
    let away = reach
    for (let step = 0; step < 40; step++) {
      point.copy(middle).addScaledVector(heading, away)
      const left = field(point.x, point.y, point.z)
      if (Math.abs(left) < 0.02) break
      away -= left * 0.9
    }
    point.copy(middle).addScaledVector(heading, away)
    const { x, y, z } = point
    slope
      .set(
        field(x + 0.6, y, z) - field(x - 0.6, y, z),
        field(x, y + 0.6, z) - field(x, y - 0.6, z),
        field(x, y, z + 0.6) - field(x, y, z - 0.6),
      )
      .normalize()
    position.setXYZ(i, x, y, z)
    slope.toArray(normals, i * 3)
    // how much of the way out is blocked by a neighbour: dark between two puffs
    let blocked = 0
    for (const reachOut of [4, 9, 16]) {
      const open = field(x + slope.x * reachOut, y + slope.y * reachOut, z + slope.z * reachOut)
      blocked += Math.max(0, 1 - open / reachOut) / 3
    }
    occlusion[i] = Math.min(0.26, blocked * 0.42)
  }
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.setAttribute('occlusion', new THREE.BufferAttribute(occlusion, 1))

  const material = createWoolMaterial(paint, fluff)
  const object = new THREE.InstancedMesh(geometry, material, SHELLS)
  object.name = name
  return {
    object,
    frame: { left: box.min.x, right: box.max.x, top: box.max.y, bottom: box.min.y },
    dispose: () => {
      geometry.dispose()
      material.dispose()
      object.dispose()
    },
  }
}
