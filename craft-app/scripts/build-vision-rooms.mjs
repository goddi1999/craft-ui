/*
 * Builds public/vision-rooms/rooms.glb, the rooms of `ui/vision-rooms`.
 *
 *   node scripts/build-vision-rooms.mjs [paths per vertex]
 *
 * Shapes come from vision-rooms/shapes.mjs. The light is worked out here once and saved in the
 * vertices, so the browser needs no lamps and no shadows. gltf-transform then packs the file.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker } from 'node:worker_threads'

import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

import { BLINDS, FURNITURE, hiddenWalls, LIGHT, SHELL } from './vision-rooms/shapes.mjs'

const PATHS = Number(process.argv[2] ?? 160)
const OUT = fileURLToPath(new URL('../public/vision-rooms/rooms.glb', import.meta.url))
/** The brightest light that can be saved. `ui/vision-rooms` multiplies by the same number. */
const BRIGHTEST = 4
const ROOMS = ['loft', 'lagoon']

const rgb = (hex) => new THREE.Color(hex).toArray()

/** Every mesh of the file: its shape in each room it is seen in, and the lights it is seen in. */
const parts = [
  ...[...SHELL, BLINDS].map((part) => {
    const isBlinds = part === BLINDS
    const shapes = ROOMS.map((room) => {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(part[room], 3))
      geometry.setIndex(new THREE.BufferAttribute(part.index, 1))
      geometry.computeVertexNormals()
      return geometry
    })
    return {
      ...part,
      shapes: { loft: shapes[0], lagoon: shapes[1] },
      lights: isBlinds ? ['evening'] : ['day', 'evening', 'lagoon'],
      extras: {
        kind: isBlinds ? 'blinds' : 'shell',
        grain: part.name === 'floor' ? 'floor' : 'stone',
      },
    }
  }),
  ...ROOMS.flatMap((room) =>
    FURNITURE[room].map(({ name, paint, geometries, grain, glows, hangs }) => {
      const merged = mergeGeometries(
        geometries.map((geometry) => {
          const plain = geometry.index ? geometry.toNonIndexed() : geometry
          plain.deleteAttribute('uv')
          return plain
        }),
      )
      return {
        name,
        paint: [paint, paint],
        shapes: { [room]: mergeVertices(merged, 1e-4) },
        lights: room === 'loft' ? ['day', 'evening'] : ['lagoon'],
        extras: { kind: 'furniture', room, grain, glows, hangs },
      }
    }),
  ),
]

/** All triangles that stand in the way of one light. */
function obstacles(name) {
  const { room, blinds } = LIGHT[name]
  const corners = []
  const colors = []
  const add = (geometry, color) => {
    const { array } = geometry.toNonIndexed().attributes.position
    for (let i = 0; i < array.length; i += 9) {
      const triangle = array.subarray(i, i + 9)
      const [a, b, c] = [0, 3, 6].map((k) => new THREE.Vector3().fromArray(triangle, k))
      if (b.sub(a).cross(c.sub(a)).length() < 1e-9) continue
      corners.push(...triangle)
      colors.push(...color)
    }
  }
  for (const { shapes, paint, extras } of parts) {
    if (shapes[room] && (extras.kind !== 'blinds' || blinds)) {
      add(shapes[room], rgb(paint[ROOMS.indexOf(room)]))
    }
  }
  for (const wall of hiddenWalls(room)) add(wall, [0.6, 0.58, 0.55])
  return { corners: new Float32Array(corners), colors: new Float32Array(colors) }
}

/** Walls and floors are seen from the inside, so their light comes from there too. */
function faceTheRoom(geometry, room) {
  const { position, normal } = geometry.attributes
  const inside = new THREE.Vector3(0, 1.4, room === 'loft' ? -5.4 : -6)
  const [p, n] = [new THREE.Vector3(), new THREE.Vector3()]
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).sub(inside).negate()
    n.fromBufferAttribute(normal, i)
    if (n.dot(p) < 0) normal.setXYZ(i, -n.x, -n.y, -n.z)
  }
}

/** Evens out the grain that a limited number of paths leaves. */
function smooth(geometry, light, rounds) {
  const { array: index } = geometry.index
  let values = light
  for (let round = 0; round < rounds; round++) {
    const sums = Float32Array.from(values, (value) => value * 2)
    const counts = new Float32Array(values.length / 3).fill(2)
    for (let i = 0; i < index.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]]
        for (let c = 0; c < 3; c++) {
          sums[a * 3 + c] += values[b * 3 + c]
          sums[b * 3 + c] += values[a * 3 + c]
        }
        counts[a]++
        counts[b]++
      }
    }
    values = sums.map((sum, i) => sum / counts[Math.floor(i / 3)])
  }
  return values
}

async function bake(name) {
  const { room } = LIGHT[name]
  const seen = parts.filter(({ lights }) => lights.includes(name))
  const total = seen.reduce((sum, { shapes }) => sum + shapes[room].attributes.position.count, 0)
  const points = new Float32Array(total * 3)
  const normals = new Float32Array(total * 3)
  let start = 0
  for (const { shapes, extras } of seen) {
    if (extras.kind !== 'furniture') faceTheRoom(shapes[room], room)
    points.set(shapes[room].attributes.position.array, start * 3)
    normals.set(shapes[room].attributes.normal.array, start * 3)
    start += shapes[room].attributes.position.count
  }
  const tree = obstacles(name)
  const light = new Float32Array(total * 3)
  const workers = Math.max(1, availableParallelism() - 2)
  await Promise.all(
    Array.from({ length: workers }, (_, i) => {
      const [from, to] = [i, i + 1].map((k) => Math.floor((total * k) / workers))
      return new Promise((resolve, reject) => {
        const workerData = { light: name, tree, points, normals, from, to, paths: PATHS }
        new Worker(new URL('./vision-rooms/bake.mjs', import.meta.url), { workerData })
          .on('message', ({ from: at, result }) => resolve(light.set(result, at * 3)))
          .on('error', reject)
      })
    }),
  )
  start = 0
  for (const part of seen) {
    const { count } = part.shapes[room].attributes.position
    const own = smooth(
      part.shapes[room],
      light.slice(start * 3, (start + count) * 3),
      part.extras.kind === 'furniture' ? 2 : 4,
    )
    // saved like a picture: more steps in the dark
    part[name] = own.map((value) => Math.min(1, value / BRIGHTEST) ** (1 / 2.2))
    start += count
  }
  console.log(name, total, 'vertices')
}

console.time('light')
for (const name of Object.keys(LIGHT)) await bake(name)
console.timeEnd('light')

const scene = new THREE.Scene()
for (const part of parts) {
  const { name, shapes, lights, extras, paint } = part
  const main = shapes.loft ?? shapes.lagoon
  const geometry = new THREE.BufferGeometry()
  geometry.setIndex(main.index)
  geometry.setAttribute('position', main.attributes.position)
  if (shapes.loft && shapes.lagoon) {
    const target = shapes.lagoon.attributes.position.clone()
    const { array } = main.attributes.position
    for (let i = 0; i < array.length; i++) target.array[i] -= array[i]
    geometry.morphAttributes.position = [target]
    geometry.morphTargetsRelative = true
  }
  for (const light of lights) {
    geometry.setAttribute(`_${light}`, new THREE.BufferAttribute(part[light], 3))
  }
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ name: 'room' }))
  mesh.name = name
  mesh.userData = { ...JSON.parse(JSON.stringify(extras)), paint }
  scene.add(mesh)
}

// the exporter was written for browsers
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result
      this.onloadend()
    })
  }
}
const raw = join(mkdtempSync(join(tmpdir(), 'vision-rooms-')), 'rooms.glb')
writeFileSync(raw, Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true })))
execFileSync('npx', ['--yes', '@gltf-transform/cli@4', 'meshopt', raw, OUT, '--level', 'high'], {
  stdio: 'inherit',
})
console.log(
  Math.round(statSync(raw).size / 1024),
  'KB →',
  Math.round(statSync(OUT).size / 1024),
  'KB',
)
